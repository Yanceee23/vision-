import { createClient } from '@supabase/supabase-js'

// Función serverless de Vercel: llama a Groq y guarda cada consulta en Supabase con la sesión del usuario (RLS)
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODELO = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b'
const TIPOS = ['objeto', 'billete', 'pregunta']
const MAX_IMAGEN = 4 * 1024 * 1024

function limpiar(texto = '') {
  // Quita razonamiento interno si el modelo lo incluye
  return texto.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' })

  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Inicia sesión para usar esta función.' })

  const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: userData, error: userError } = await supabase.auth.getUser(auth.slice(7))
  if (userError || !userData?.user) return res.status(401).json({ error: 'Tu sesión expiró. Vuelve a entrar.' })

  const { tipo, prompt, entrada, imageBase64, mimeType } = req.body ?? {}
  if (!TIPOS.includes(tipo) || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Solicitud inválida.' })
  }
  if (imageBase64 && imageBase64.length > MAX_IMAGEN) {
    return res.status(413).json({ error: 'La imagen es muy grande. Intenta con otra foto.' })
  }
  if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: 'Falta configurar la clave de IA.' })

  const content = imageBase64
    ? [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: `data:${mimeType || 'image/jpeg'};base64,${imageBase64}` } },
      ]
    : prompt

  let texto = ''
  let exito = true
  try {
    const r = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODELO,
        messages: [{ role: 'user', content }],
        temperature: 0.2,
        max_completion_tokens: 400,
      }),
    })
    if (r.status === 429) return res.status(429).json({ error: 'Servicio ocupado, intenta en un minuto.' })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      console.error('Groq error', r.status, data?.error?.message)
      return res.status(502).json({ error: 'La IA no pudo responder. Intenta de nuevo.' })
    }
    texto = limpiar(data.choices?.[0]?.message?.content)
    if (!texto) {
      exito = false
      return res.status(502).json({ error: 'La IA no devolvió respuesta. Intenta de nuevo.' })
    }
  } catch (err) {
    console.error('Fallo al llamar a Groq', err)
    return res.status(502).json({ error: 'No se pudo conectar con la IA. Intenta de nuevo.' })
  }

  let confianza = null
  if (tipo === 'billete') {
    try {
      const c = JSON.parse(texto.match(/\{[\s\S]*\}/)?.[0] ?? '')?.confianza
      if (['alta', 'media', 'baja'].includes(c)) confianza = c
    } catch {
      confianza = 'baja'
    }
  }

  const { error: insertError } = await supabase.from('consultas').insert({
    tipo,
    entrada: typeof entrada === 'string' ? entrada.slice(0, 1000) : null,
    respuesta: texto.slice(0, 4000),
    confianza,
    exito,
    user_id: userData.user.id,
  })
  if (insertError) console.error('No se guardó la consulta:', insertError.message)

  return res.status(200).json({ text: texto })
}
