import { supabase } from '../lib/supabase.js'

// Llama a la función de Vercel /api/ia con la sesión del usuario
export async function askAI({ tipo, prompt, entrada, imageBase64, mimeType }) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Inicia sesión para usar esta función.')

  let r
  try {
    r = await fetch('/api/ia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ tipo, prompt, entrada, imageBase64, mimeType }),
    })
  } catch {
    throw new Error('No hay conexión. Revisa tu internet e intenta de nuevo.')
  }

  const json = await r.json().catch(() => ({}))
  if (!r.ok) {
    if (r.status === 404) throw new Error('La función de IA solo funciona en la versión publicada.')
    throw new Error(json.error || 'La IA no pudo responder. Intenta de nuevo.')
  }
  return json.text
}
