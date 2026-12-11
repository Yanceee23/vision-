import { forwardRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import PageLayout from '../components/PageLayout.jsx'
import ResponsePanel from '../components/ResponsePanel.jsx'
import CameraCapture from '../components/CameraCapture.jsx'
import Button from '../components/Button.jsx'
import { askAI } from '../services/aiService.js'
import { useVoice } from '../voice/VoiceContext.jsx'

const PROMPT =
  'Describe en español, en máximo 3 frases cortas, el objeto principal de la imagen para una persona ciega: qué es, color y cualquier texto visible. Si no puedes identificarlo, dilo. Responde solo la descripción, sin formato markdown.'

const Objetos = forwardRef(function Objetos({ onBack }, ref) {
  const { speak } = useVoice()
  const [cargando, setCargando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const analizar = async ({ base64, mimeType }) => {
    setCargando(true)
    setResultado(null)
    speak('Analizando imagen.')
    try {
      const texto = await askAI({ tipo: 'objeto', prompt: PROMPT, imageBase64: base64, mimeType })
      setResultado({ tipo: 'info', texto })
      speak(texto)
    } catch (err) {
      setResultado({ tipo: 'error', texto: err.message })
      speak(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <PageLayout ref={ref} title="Identificador de objetos" onBack={onBack}>
      <p className="mb-4 text-texto2">Toma una foto o elige una imagen y escucha qué es.</p>
      <CameraCapture onCapture={analizar} disabled={cargando} />

      <div aria-busy={cargando} aria-live="polite">
        {cargando && <p className="mt-4 font-semibold">Analizando imagen…</p>}
      </div>

      {resultado && (
        <>
          <ResponsePanel tipo={resultado.tipo} titulo="Descripción">
            {resultado.texto}
          </ResponsePanel>
          {resultado.tipo !== 'error' && (
            <Button variante="secundario" icon={RotateCcw} className="mt-4" onClick={() => speak(resultado.texto)}>
              Repetir descripción
            </Button>
          )}
        </>
      )}
    </PageLayout>
  )
})

export default Objetos
