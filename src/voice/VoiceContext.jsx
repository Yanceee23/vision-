import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../auth/AuthContext.jsx'

const VoiceContext = createContext(null)

const Recognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

const ERRORES = {
  'not-allowed': 'Permiso de micrófono denegado. Actívalo en el navegador.',
  'service-not-allowed': 'Permiso de micrófono denegado. Actívalo en el navegador.',
  'no-speech': 'No se detectó voz. Intenta de nuevo.',
  'audio-capture': 'No se encontró un micrófono.',
  network: 'Error de red en el reconocimiento de voz.',
  aborted: 'Se detuvo la escucha.',
}
const NO_COMPATIBLE = 'Tu navegador no permite el dictado por voz. Usa Chrome o Edge, o escribe el texto.'

// Chrome corta textos largos: se lee por frases de hasta ~200 caracteres
function partirTexto(texto) {
  const frases = texto.replace(/\s+/g, ' ').trim().match(/[^.!?;:]+[.!?;:]*/g) ?? []
  const partes = []
  let actual = ''
  for (const frase of frases) {
    if ((actual + frase).length > 200 && actual) {
      partes.push(actual.trim())
      actual = ''
    }
    actual += frase
  }
  if (actual.trim()) partes.push(actual.trim())
  return partes
}

function vozEspanol() {
  const voces = synth?.getVoices() ?? []
  return voces.find((v) => v.lang === 'es-ES') ?? voces.find((v) => v.lang?.startsWith('es')) ?? null
}

export function VoiceProvider({ children }) {
  const { user } = useAuth()
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState('')
  const [vozActivada, setVozActivadaState] = useState(true)
  const [velocidad, setVelocidadState] = useState(1)
  const [anuncio, setAnuncio] = useState('')

  const recognitionRef = useRef(null)
  const ultimaFraseRef = useRef('')
  const prefsRef = useRef({ vozActivada: true, velocidad: 1 })

  // Cargar preferencias al iniciar sesión; si falla, se quedan los valores por defecto
  useEffect(() => {
    if (!user) return
    let activo = true
    supabase
      .from('preferencias')
      .select('voz_activada, velocidad_voz')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (!activo) return
        if (err) return console.error('No se pudieron cargar las preferencias:', err.message)
        if (data) {
          setVozActivadaState(data.voz_activada)
          setVelocidadState(Number(data.velocidad_voz) || 1)
          prefsRef.current = { vozActivada: data.voz_activada, velocidad: Number(data.velocidad_voz) || 1 }
        }
      })
    return () => {
      activo = false
    }
  }, [user])

  const guardarPreferencias = useCallback(
    async (cambios) => {
      prefsRef.current = { ...prefsRef.current, ...cambios }
      if (!user) return
      const { error: err } = await supabase.from('preferencias').upsert({
        user_id: user.id,
        voz_activada: prefsRef.current.vozActivada,
        velocidad_voz: prefsRef.current.velocidad,
        actualizado: new Date().toISOString(),
      })
      if (err) console.error('No se pudieron guardar las preferencias:', err.message)
    },
    [user],
  )

  const setVozActivada = useCallback(
    (valor) => {
      setVozActivadaState(valor)
      if (!valor) synth?.cancel()
      guardarPreferencias({ vozActivada: valor })
    },
    [guardarPreferencias],
  )

  const setVelocidad = useCallback(
    (valor) => {
      setVelocidadState(valor)
      guardarPreferencias({ velocidad: valor })
    },
    [guardarPreferencias],
  )

  // Anuncio para lectores de pantalla (siempre, aunque la voz esté apagada)
  const anunciar = useCallback((texto) => {
    setAnuncio('')
    setTimeout(() => setAnuncio(texto), 50)
  }, [])

  const detenerEscucha = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  const speak = useCallback(
    (texto) => {
      if (!texto) return
      ultimaFraseRef.current = texto
      anunciar(texto)
      // Apagar el micrófono mientras la app habla
      detenerEscucha()
      if (!prefsRef.current.vozActivada || !synth) return

      synth.cancel()
      const partes = partirTexto(texto)
      const voz = vozEspanol()
      partes.forEach((parte, i) => {
        const u = new SpeechSynthesisUtterance(parte)
        u.lang = 'es-ES'
        u.rate = prefsRef.current.velocidad
        if (voz) u.voice = voz
        if (i === 0) u.onstart = () => setIsSpeaking(true)
        if (i === partes.length - 1) {
          u.onend = () => setIsSpeaking(false)
        }
        u.onerror = () => setIsSpeaking(false)
        synth.speak(u)
      })
    },
    [anunciar, detenerEscucha],
  )

  const stop = useCallback(() => {
    synth?.cancel()
    setIsSpeaking(false)
    detenerEscucha()
  }, [detenerEscucha])

  const repeat = useCallback(() => {
    speak(ultimaFraseRef.current || 'Todavía no hay nada que repetir.')
  }, [speak])

  const listen = useCallback(() => {
    return new Promise((resolve, reject) => {
      setError('')
      if (!Recognition) {
        setError(NO_COMPATIBLE)
        return reject(new Error(NO_COMPATIBLE))
      }
      // Un solo reconocimiento a la vez y sin voz de la app de fondo
      detenerEscucha()
      synth?.cancel()
      setIsSpeaking(false)

      const rec = new Recognition()
      rec.lang = 'es-ES'
      rec.continuous = false
      rec.interimResults = false
      rec.maxAlternatives = 1
      recognitionRef.current = rec

      let terminado = false
      const fallar = (mensaje) => {
        if (terminado) return
        terminado = true
        setError(mensaje)
        reject(new Error(mensaje))
      }

      rec.onresult = (e) => {
        if (terminado) return
        terminado = true
        resolve(e.results[0][0].transcript.trim())
      }
      rec.onerror = (e) => fallar(ERRORES[e.error] ?? 'No se pudo usar el micrófono.')
      rec.onend = () => {
        if (recognitionRef.current === rec) recognitionRef.current = null
        setIsListening(false)
        fallar(ERRORES['no-speech'])
      }

      try {
        rec.start()
        setIsListening(true)
      } catch {
        fallar('No se pudo iniciar el micrófono. Intenta de nuevo.')
      }
    })
  }, [detenerEscucha])

  // Algunas voces cargan tarde en Chrome
  useEffect(() => {
    if (!synth) return
    synth.getVoices()
    const alCargar = () => synth.getVoices()
    synth.addEventListener?.('voiceschanged', alCargar)
    return () => {
      synth.removeEventListener?.('voiceschanged', alCargar)
      synth.cancel()
    }
  }, [])

  const value = {
    listen,
    speak,
    stop,
    repeat,
    isListening,
    isSpeaking,
    error,
    supported: Boolean(Recognition),
    ttsSupported: Boolean(synth),
    vozActivada,
    setVozActivada,
    velocidad,
    setVelocidad,
  }

  return (
    <VoiceContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="sr-only">
        {anuncio}
      </div>
    </VoiceContext.Provider>
  )
}

export function useVoice() {
  const ctx = useContext(VoiceContext)
  if (!ctx) throw new Error('useVoice debe usarse dentro de VoiceProvider')
  return ctx
}
