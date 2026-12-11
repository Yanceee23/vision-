import { forwardRef, useState } from 'react'
import { Mic, Equal } from 'lucide-react'
import PageLayout from '../components/PageLayout.jsx'
import ResponsePanel from '../components/ResponsePanel.jsx'
import Button from '../components/Button.jsx'
import { parseOperation } from '../utils/parseOperation.js'
import { useVoice } from '../voice/VoiceContext.jsx'

const fmt = (n) => String(n).replace('.', ',')

const Calculadora = forwardRef(function Calculadora({ onBack }, ref) {
  const { listen, speak, isListening, supported } = useVoice()
  const [entrada, setEntrada] = useState('')
  const [resultado, setResultado] = useState(null)

  const calcular = (texto) => {
    const r = parseOperation(texto)
    if (r.error) {
      setResultado({ tipo: 'error', error: r.error })
      speak(r.error)
      return
    }
    setResultado({ tipo: 'exito', ...r })
    speak(`${fmt(r.a)} ${r.palabra} ${fmt(r.b)} es igual a ${fmt(r.resultado)}`)
  }

  const dictar = async () => {
    try {
      const texto = await listen()
      setEntrada(texto)
      calcular(texto)
    } catch (err) {
      setResultado({ tipo: 'error', error: err.message })
    }
  }

  return (
    <PageLayout ref={ref} title="Calculadora por voz" onBack={onBack}>
      <p className="text-texto2">Di o escribe una operación, por ejemplo «cuánto es 50 más 30».</p>

      <Button icon={Mic} className="mt-4 w-full text-lg" onClick={dictar} disabled={isListening || !supported}>
        {isListening ? 'Escuchando…' : 'Dictar operación'}
      </Button>

      <form
        className="mt-4 grid gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          calcular(entrada)
        }}
      >
        <label htmlFor="operacion" className="font-semibold">
          Escribe la operación
        </label>
        <input
          id="operacion"
          inputMode="text"
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          className="min-h-12 rounded-xl border border-texto2 bg-white px-3 text-texto"
        />
        <Button type="submit" variante="secundario" icon={Equal} className="justify-self-start">
          Calcular
        </Button>
      </form>

      {resultado && (
        <ResponsePanel tipo={resultado.tipo} titulo="Resultado">
          {resultado.error ? (
            resultado.error
          ) : (
            <>
              <p>
                Operación: {fmt(resultado.a)} {resultado.op} {fmt(resultado.b)}
              </p>
              <p className="text-xl font-bold">Resultado: {fmt(resultado.resultado)}</p>
            </>
          )}
        </ResponsePanel>
      )}
    </PageLayout>
  )
})

export default Calculadora
