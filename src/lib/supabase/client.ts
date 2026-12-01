import { createBrowserClient } from '@supabase/ssr';

export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes('your-project-id')) {
    throw new Error('Supabase वातावरण भेरिएबलहरू कन्फिगर गरिएको छैन।');
  }

  return createBrowserClient(url, anonKey);
}
