import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function getAuthenticatedAdmin() {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}
