import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export type PermissionsMap = Record<string, string[]>;

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  role: string | null;
  roleName: string | null;
  permissions: PermissionsMap;
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select(
      `
      first_names,
      paternal_surname,
      maternal_surname,
      avatar_url,
      cover_url,
      role,
      roles (
        name,
        permissions
      )
    `,
    )
    .eq('id', user.id)
    .eq('is_deleted', false)
    .maybeSingle();

  const fullName = [
    profile?.first_names,
    profile?.paternal_surname,
    profile?.maternal_surname,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();

  const roleData = Array.isArray(profile?.roles) ? profile.roles[0] : profile?.roles;

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: fullName || user.email?.split('@')[0] || 'Usuario',
    avatarUrl: profile?.avatar_url ?? null,
    coverUrl: profile?.cover_url ?? null,
    role: profile?.role ?? null,
    roleName: roleData?.name ?? null,
    permissions: (roleData?.permissions as PermissionsMap) ?? {},
  };
});