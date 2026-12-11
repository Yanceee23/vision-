import { LogOut, Square, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'
import { useVoice } from '../voice/VoiceContext.jsx'
import Button from './Button.jsx'

export default function Header() {
  const { user, isAnonymous, signOut } = useAuth()
  const { stop, repeat, vozActivada, setVozActivada, isListening, isSpeaking } = useVoice()

  const estado = isListening ? 'Escuchando…' : isSpeaking ? 'Micrófono apagado · Hablando…' : 'Micrófono apagado'

  return (
    <header className="border-b border-borde bg-white">
      <div className="mx-auto grid max-w-[720px] gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-texto">
            <span className="font-semibold">Visión Accesible</span>
            <span className="text-texto2"> · Sesión: {isAnonymous ? 'invitado' : user?.email}</span>
          </p>
          <Button variante="secundario" icon={LogOut} onClick={signOut}>
            Cerrar sesión
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variante="secundario" icon={Square} onClick={stop}>
            Detener voz
          </Button>
          <Button variante="secundario" icon={RotateCcw} onClick={repeat}>
            Repetir última respuesta
          </Button>
          <Button
            variante="secundario"
            icon={vozActivada ? Volume2 : VolumeX}
            aria-pressed={vozActivada}
            onClick={() => setVozActivada(!vozActivada)}
          >
            Voz de la app: {vozActivada ? 'activada' : 'desactivada'}
          </Button>
        </div>

        <p role="status" className="text-base font-semibold text-texto">
          Estado: {estado}
        </p>
      </div>
    </header>
  )
}
