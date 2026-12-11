import { forwardRef, useState } from 'react'
import { Mic, Send, RotateCcw } from 'lucide-react'
import PageLayout from '../components/PageLayout.jsx'
import ResponsePanel from '../components/ResponsePanel.jsx'
import Button from '../components/Button.jsx'
import { askAI } from '../services/aiService.js'
import { useVoice } from '../voice/VoiceContext.jsx'

const Preguntas = forwardRef(function Preguntas({ onBack }, ref) {
  const { listen, speak, isListening, supported } = useVoice()
  const [pregunta, setPregunta] = useState('')
  const [cargando, setCargando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const enviar = async (texto) => {
    const q = texto.trim()
    if (!q) return setResultado({ tipo: 'aviso', texto: 'Escribe o di una pregunta.' })
    setCargando(true)
    setResultado(null)
    try {
      const prompt = `Responde en español sencillo, en máximo 4 frases cortas, sin listas ni formato markdown, para que se pueda escuchar en voz alta. Pregunta: ${q}`
      const respuesta = await askAI({ tipo: 'pregunta', prompt, entrada: q })
      setResultado({ tipo: 'info', texto: respuesta })
      speak(respuesta)
    } catch (err) {
      setResultado({ tipo: 'error', texto: err.message })
      speak(err.message)
    } finally {
      setCargando(false)
    }
  }

  const hablar = async () => {
    try {
      const q = await listen()
      setPregunta(q)
      enviar(q)
    } catch (err) {
      setResultado({ tipo: 'error', texto: err.message })
    }
  }

  return (
    <PageLayout ref={ref} title="Asistente de preguntas" onBack={onBack}>
      <Button icon={Mic} className="w-full text-lg" onClick={hablar} disabled={isListening || cargando || !supported}>
        {isListening ? 'Escuchando…' : 'Hacer una pregunta'}
      </Button>

      <form
        className="mt-4 grid gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          enviar(pregunta)
        }}
      >
        <label htmlFor="pregunta" className="font-semibold">
          Escribe tu pregunta
        </label>
        <input
          id="pregunta"
          value={pregunta}
          onChange={(e) => setPregunta(e.target.value)}
          className="min-h-12 rounded-xl border border-texto2 bg-white px-3 text-texto"
        />
        <Button type="submit" variante="secundario" icon={Send} disabled={cargando} className="justify-self-start">
          Enviar
        </Button>
      </form>

      <div aria-busy={cargando} aria-live="polite">
        {cargando && <p className="mt-4 font-semibold">Pensando…</p>}
      </div>

      {resultado && (
        <>
          <ResponsePanel tipo={resultado.tipo} titulo="Respuesta">
            {resultado.texto}
          </ResponsePanel>
          {resultado.tipo === 'info' && (
            <Button variante="secundario" icon={RotateCcw} className="mt-4" onClick={() => speak(resultado.texto)}>
              Repetir respuesta
            </Button>
          )}
        </>
      )}
    </PageLayout>
  )
})

export default Preguntas
