# Visión Accesible

Web para personas ciegas que lee, escucha y describe lo que la cámara ve. Hecha para Supabase Builder Day.

## Funciones

- Dictado por voz
- Lector de textos
- Identificador de objetos (en construcción)
- Calculadora por voz (en construcción)
- Reconocimiento de billetes (en construcción)
- Asistente de preguntas (en construcción)

## Supabase

- **Auth:** correo y contraseña, y «Probar sin cuenta» (inicio anónimo).
- **Database:** tablas `consultas` y `preferencias` con RLS; cada usuario solo ve lo suyo. SQL en `supabase/schema.sql`.
- **Realtime:** «Mi historial» se actualiza en vivo (en construcción).

## Ejecutar en local

```bash
npm install
cp .env.example .env.local   # y completa las variables
npm run dev
```

Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y, solo en Vercel, `GROQ_API_KEY`.
