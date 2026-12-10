import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: string | null;
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  console.log("user: ", user);

  const { data: profile } = await supabase
    .from('profiles')
    .select("*")
    .eq('id', user.id)
    .single();

  console.log("profile: ", profile);

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: profile?.first_names || 'Usuario',
    avatarUrl:
      profile?.avatar_url ?? (user.user_metadata?.avatar_url as string | undefined) ?? null,
    role:
      (profile?.roles as { name?: string } | null)?.name ??
      (user.app_metadata?.role as string | undefined) ??
      null,
  };
});