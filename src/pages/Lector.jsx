import { forwardRef, useState } from 'react'
import { Volume2, Square, RotateCcw } from 'lucide-react'
import PageLayout from '../components/PageLayout.jsx'
import ResponsePanel from '../components/ResponsePanel.jsx'
import Button from '../components/Button.jsx'
import { useVoice } from '../voice/VoiceContext.jsx'

const MAX_BYTES = 500 * 1024

const Lector = forwardRef(function Lector({ onBack }, ref) {
  const { speak, stop, repeat, isSpeaking, ttsSupported } = useVoice()
  const [texto, setTexto] = useState('')
  const [mensaje, setMensaje] = useState(null)

  const leer = () => {
    if (!texto.trim()) return setMensaje({ tipo: 'aviso', texto: 'Escribe o pega un texto para leer.' })
    setMensaje(null)
    speak(texto)
  }

  const cargarArchivo = async (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.name.toLowerCase().endsWith('.txt')) {
      return setMensaje({ tipo: 'error', texto: 'Solo se pueden cargar archivos .txt.' })
    }
    if (archivo.size > MAX_BYTES) {
      return setMensaje({ tipo: 'error', texto: 'El archivo es muy grande. Máximo 500 KB.' })
    }
    try {
      const contenido = await archivo.text()
      setTexto(contenido)
      setMensaje({ tipo: 'exito', texto: `Archivo «${archivo.name}» cargado. Pulsa «Leer».` })
    } catch {
      setMensaje({ tipo: 'error', texto: 'No se pudo leer el archivo.' })
    }
  }

  return (
    <PageLayout ref={ref} title="Lector de textos" onBack={onBack}>
      <p className="text-texto2">Escribe, pega o carga un texto y la app lo lee en voz alta.</p>

      {!ttsSupported && (
        <p className="mt-4 rounded-xl bg-aviso-bg p-3 text-aviso">Tu navegador no permite leer en voz alta.</p>
      )}

      <div className="mt-4 grid gap-1">
        <label htmlFor="texto-lector" className="font-semibold">
          Texto para leer
        </label>
        <textarea
          id="texto-lector"
          rows={8}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="rounded-xl border border-texto2 bg-white p-3 text-texto"
        />
      </div>

      <div className="mt-4 grid gap-1">
        <label htmlFor="archivo-txt" className="font-semibold">
          Cargar archivo .txt
        </label>
        <input
          id="archivo-txt"
          type="file"
          accept=".txt,text/plain"
          onChange={cargarArchivo}
          className="min-h-12 rounded-xl border border-borde bg-white p-2 text-texto file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-secundario file:px-3 file:font-semibold file:text-texto"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button icon={Volume2} onClick={leer}>
          {isSpeaking ? 'Leyendo…' : 'Leer'}
        </Button>
        <Button variante="secundario" icon={Square} onClick={stop}>
          Detener
        </Button>
        <Button variante="secundario" icon={RotateCcw} onClick={repeat}>
          Repetir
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

export default Lector
