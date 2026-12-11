import { Mic, BookOpen, ScanEye, Calculator, Banknote, MessageCircleQuestion } from 'lucide-react'

// Las 6 funciones de la app; `view` es el nombre del estado en App.jsx
export const FEATURES = [
  { view: 'dictado', title: 'Dictado por voz', description: 'Habla y se escribe el texto.', icon: Mic },
  { view: 'lector', title: 'Lector de textos', description: 'Lee en voz alta un texto escrito o pegado.', icon: BookOpen },
  { view: 'objetos', title: 'Identificador de objetos', description: 'Toma una foto y escucha qué es.', icon: ScanEye },
  { view: 'calculadora', title: 'Calculadora por voz', description: 'Di o escribe una operación.', icon: Calculator },
  { view: 'billetes', title: 'Reconocimiento de billetes', description: 'Estima la denominación de un billete.', icon: Banknote },
  { view: 'preguntas', title: 'Asistente de preguntas', description: 'Pregunta y escucha una respuesta sencilla.', icon: MessageCircleQuestion },
]
