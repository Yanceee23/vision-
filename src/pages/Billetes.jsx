import { forwardRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import PageLayout from '../components/PageLayout.jsx'
import ResponsePanel from '../components/ResponsePanel.jsx'
import CameraCapture from '../components/CameraCapture.jsx'
import Button from '../components/Button.jsx'
import { askAI } from '../services/aiService.js'
import { useVoice } from '../voice/VoiceContext.jsx'

const PROMPT =
  'Identifica la denominación probable del billete de la imagen. Responde SOLO JSON, sin texto extra: {"moneda": "...", "denominacion": "...", "confianza": "alta|media|baja"}. Escribe la moneda en español (por ejemplo "dólares estadounidenses"). Si no hay un billete visible usa confianza baja.'
const AVISO_FIJO = 'Esta función solo estima la denominación; no verifica autenticidad.'
const NO_SEGURO = 'No se pudo identificar con seguridad. Intenta con más luz y el billete completo.'

function interpretar(texto) {
  try {
    const json = JSON.parse(texto.match(/\{[\s\S]*\}/)?.[0] ?? '')
    if (!['alta', 'media'].includes(json.confianza) || !json.denominacion) return null
    return `Billete probable: ${json.denominacion} ${json.moneda ?? ''}. Confianza ${json.confianza}.`.replace(/\s+\./, '.')
  } catch {
    return null
  }
}

const Billetes = forwardRef(function Billetes({ onBack }, ref) {
  const { speak } = useVoice()
  const [cargando, setCargando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const analizar = async ({ base64, mimeType }) => {
    setCargando(true)
    setResultado(null)
    speak('Analizando billete.')
    try {
      const texto = await askAI({ tipo: 'billete', prompt: PROMPT, imageBase64: base64, mimeType })
      const frase = interpretar(texto)
      if (frase) {
        setResultado({ tipo: 'exito', texto: frase })
        speak(`${frase} ${AVISO_FIJO}`)
      } else {
        setResultado({ tipo: 'aviso', texto: NO_SEGURO })
        speak(NO_SEGURO)
      }
    } catch (err) {
      setResultado({ tipo: 'error', texto: err.message })
      speak(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <PageLayout ref={ref} title="Reconocimiento de billetes" onBack={onBack}>
      <p className="mb-2 text-texto2">Muestra el billete completo a la cámara, con buena luz.</p>
      <p className="mb-4 rounded-xl bg-aviso-bg p-3 text-aviso">{AVISO_FIJO}</p>
      <CameraCapture onCapture={analizar} disabled={cargando} />

      <div aria-busy={cargando} aria-live="polite">
        {cargando && <p className="mt-4 font-semibold">Analizando billete…</p>}
      </div>

      {resultado && (
        <>
          <ResponsePanel tipo={resultado.tipo} titulo="Resultado">
            {resultado.texto}
          </ResponsePanel>
          {resultado.tipo !== 'error' && (
            <Button variante="secundario" icon={RotateCcw} className="mt-4" onClick={() => speak(resultado.texto)}>
              Repetir resultado
            </Button>
          )}
        </>
      )}
    </PageLayout>
  )
})

export default Billetes
