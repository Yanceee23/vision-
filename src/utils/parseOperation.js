// Interpreta una operación hablada o escrita, sin eval() ni Function()
const NUMEROS = {
  cero: '0', uno: '1', una: '1', dos: '2', tres: '3', cuatro: '4', cinco: '5',
  seis: '6', siete: '7', ocho: '8', nueve: '9', diez: '10',
}
const SIMBOLO = { '+': 'más', '-': 'menos', '*': 'por', '/': 'entre' }

export function parseOperation(entrada) {
  let t = (entrada ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!]/g, ' ')
    .replace(/\b(cuanto es|cuanto da|calcula|multiplica|divide|suma|resta)\b/g, ' ')

  t = t.replace(/\b(cero|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b/g, (m) => NUMEROS[m])
  t = t
    .replace(/\bmultiplicado por\b/g, ' * ')
    .replace(/\bdividido (entre|por)\b/g, ' / ')
    .replace(/\bentre\b/g, ' / ')
    .replace(/\bpor\b/g, ' * ')
    .replace(/\bmas\b/g, ' + ')
    .replace(/\bmenos\b/g, ' - ')
    .replace(/(\d)\s*x\s*(\d)/g, '$1 * $2')
    .replace(/\by\b/g, ' ')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')

  const m = t.match(/(-?\d+(?:[.,]\d+)?)\s*([+\-*/])\s*(-?\d+(?:[.,]\d+)?)/)
  if (!m) return { error: 'No entendí la operación. Ejemplo: «50 más 30».' }

  const a = parseFloat(m[1].replace(',', '.'))
  const op = m[2]
  const b = parseFloat(m[3].replace(',', '.'))
  if (op === '/' && b === 0) return { error: 'No se puede dividir entre cero.' }

  const r = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b
  const resultado = Math.round(r * 10000) / 10000
  return { a, op, b, resultado, palabra: SIMBOLO[op] }
}
