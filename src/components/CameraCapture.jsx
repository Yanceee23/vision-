import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Aperture } from 'lucide-react'
import Button from './Button.jsx'

const ANCHO_MAX = 1024

// Reduce una imagen a 1024 px de ancho y la devuelve como JPEG base64
function aJpeg(fuente, ancho, alto) {
  const escala = Math.min(1, ANCHO_MAX / ancho)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(ancho * escala)
  canvas.height = Math.round(alto * escala)
  canvas.getContext('2d').drawImage(fuente, 0, 0, canvas.width, canvas.height)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
  return { base64: dataUrl.split(',')[1], mimeType: 'image/jpeg' }
}

export default function CameraCapture({ onCapture, disabled }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [activa, setActiva] = useState(false)
  const [error, setError] = useState('')

  const apagar = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setActiva(false)
  }

  useEffect(() => apagar, [])

  // Conectar el stream cuando el <video> ya existe en la página
  useEffect(() => {
    const v = videoRef.current
    if (activa && v && streamRef.current) {
      v.srcObject = streamRef.current
      v.play().catch(() => {})
    }
  }, [activa])

  const activar = async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      return setError('Este navegador no permite usar la cámara. Elige una imagen.')
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      streamRef.current = stream
      setActiva(true)
    } catch (err) {
      if (err.name === 'NotAllowedError') setError('Permiso de cámara denegado. Actívalo en el navegador o elige una imagen.')
      else if (err.name === 'NotFoundError') setError('No se encontró una cámara. Elige una imagen.')
      else setError('No se pudo activar la cámara. Elige una imagen.')
    }
  }

  const tomarFoto = () => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return setError('La cámara aún no está lista. Intenta de nuevo.')
    onCapture(aJpeg(v, v.videoWidth, v.videoHeight))
  }

  const elegirArchivo = (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) return setError('El archivo no es una imagen.')
    const url = URL.createObjectURL(archivo)
    const img = new Image()
    img.onload = () => {
      onCapture(aJpeg(img, img.naturalWidth, img.naturalHeight))
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      setError('No se pudo abrir la imagen.')
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        {!activa ? (
          <Button icon={Camera} onClick={activar} disabled={disabled}>
            Activar cámara
          </Button>
        ) : (
          <>
            <Button icon={Aperture} onClick={tomarFoto} disabled={disabled} className="text-lg">
              Tomar foto
            </Button>
            <Button variante="secundario" icon={CameraOff} onClick={apagar}>
              Apagar cámara
            </Button>
          </>
        )}
      </div>

      {activa && (
        <video
          ref={videoRef}
          aria-label="Vista de la cámara"
          autoPlay
          playsInline
          muted
          className="w-full rounded-xl border border-borde bg-black"
        />
      )}

      <div className="grid gap-1">
        <label htmlFor="elegir-imagen" className="font-semibold">
          O elegir una imagen
        </label>
        <input
          id="elegir-imagen"
          type="file"
          accept="image/*"
          capture="environment"
          disabled={disabled}
          onChange={elegirArchivo}
          className="min-h-12 rounded-xl border border-borde bg-white p-2 text-texto file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-secundario file:px-3 file:font-semibold file:text-texto"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-error-bg p-3 text-error">
          {error}
        </p>
      )}
    </div>
  )
}
