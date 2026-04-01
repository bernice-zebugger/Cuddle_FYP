import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// Automatically reads from NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY
// and crucially: stores the session safely in cookies so the Next.js Middleware can read it!
export const supabase = createClientComponentClient()
