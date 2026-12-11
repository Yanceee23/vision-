import { forwardRef, useState } from 'react'
import { Mic, Copy, Eraser, Volume2 } from 'lucide-react'
import PageLayout from '../components/PageLayout.jsx'
import ResponsePanel from '../components/ResponsePanel.jsx'
import Button from '../components/Button.jsx'
import { useVoice } from '../voice/VoiceContext.jsx'

const Dictado = forwardRef(function Dictado({ onBack }, ref) {
  const { listen, speak, isListening, supported } = useVoice()
  const [texto, setTexto] = useState('')
  const [mensaje, setMensaje] = useState(null)

  const dictar = async () => {
    setMensaje(null)
    try {
      const frase = await listen()
      if (!frase) return
      // Añade al texto existente, no lo reemplaza
      setTexto((prev) => (prev.trim() ? `${prev.trim()} ${frase}` : frase))
      setMensaje({ tipo: 'exito', texto: `Texto agregado: ${frase}` })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  const copiar = async () => {
    if (!texto.trim()) return setMensaje({ tipo: 'aviso', texto: 'No hay texto para copiar.' })
    try {
      await navigator.clipboard.writeText(texto)
      setMensaje({ tipo: 'exito', texto: 'Texto copiado.' })
      speak('Texto copiado.')
    } catch {
      setMensaje({ tipo: 'error', texto: 'No se pudo copiar. Selecciona el texto y cópialo a mano.' })
    }
  }

  const limpiar = () => {
    setTexto('')
    setMensaje({ tipo: 'info', texto: 'Texto borrado.' })
    speak('Texto borrado.')
  }

  const leer = () => {
    if (!texto.trim()) return setMensaje({ tipo: 'aviso', texto: 'No hay texto para leer.' })
    speak(texto)
  }

  return (
    <PageLayout ref={ref} title="Dictado por voz" onBack={onBack}>
      <p className="text-texto2">Pulsa «Dictar», habla y tu frase se agrega al texto. También puedes escribir.</p>

      {!supported && (
        <p className="mt-4 rounded-xl bg-aviso-bg p-3 text-aviso">
          Tu navegador no permite el dictado por voz. Usa Chrome o Edge, o escribe el texto.
        </p>
      )}

      <Button icon={Mic} className="mt-4 w-full text-lg" onClick={dictar} disabled={isListening || !supported}>
        {isListening ? 'Escuchando…' : 'Dictar'}
      </Button>

      <div className="mt-4 grid gap-1">
        <label htmlFor="texto-dictado" className="font-semibold">
          Texto dictado
        </label>
        <textarea
          id="texto-dictado"
          rows={6}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="rounded-xl border border-texto2 bg-white p-3 text-texto"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button variante="secundario" icon={Copy} onClick={copiar}>
          Copiar
        </Button>
        <Button variante="secundario" icon={Eraser} onClick={limpiar}>
          Limpiar
        </Button>
        <Button variante="secundario" icon={Volume2} onClick={leer}>
          Leer en voz alta
        </Button>
      </div>

      {mensaje && (
        <ResponsePanel tipo={mensaje.tipo} titulo="Mensaje">
          {mensaje.texto}
        </ResponsePanel>
      )}
    </PageLayout>
  )
})

export default Dictado
