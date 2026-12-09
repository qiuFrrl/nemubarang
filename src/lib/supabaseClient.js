import { createClient } from '@supabase/supabase-js'

// inisialisasi koneksi ke project Supabase pakai key dari file .env
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)