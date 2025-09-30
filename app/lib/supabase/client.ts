import { createBrowserClient } from '@supabase/ssr'
import 'dotenv/config';

export function createClient() {
  console.log(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  console.log(process.env.NEXT_PUBLIC_SUPABASE_URL);
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  )
}