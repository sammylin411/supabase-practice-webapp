import { createClient } from '@supabase/supabase-js'

// The one place that opens the connection to our Supabase project.
//
// Both values come from app/.env. They are not secrets: they are meant to be
// visible in the web page. The database's row level security is what keeps
// each person's todos private.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
