import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en las variables de entorno.')
}

// Valores de relleno para que la página cargue aunque falten las variables
export const supabase = createClient(
  supabaseUrl || 'https://falta-configurar.supabase.co',
  supabaseAnonKey || 'falta-configurar',
)
