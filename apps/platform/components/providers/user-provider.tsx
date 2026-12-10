'use client';

import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import type { CurrentUser } from '@/lib/auth/get-current-user';

interface UserContextValue {
  user: CurrentUser | null;
}

const UserContext = React.createContext<UserContextValue | undefined>(undefined);

interface UserProviderProps {
  initialUser: CurrentUser | null;
  children: React.ReactNode;
}

export function UserProvider({ initialUser, children }: UserProviderProps) {
  const [user, setUser] = React.useState<CurrentUser | null>(initialUser);
  const supabase = React.useMemo(() => createClient(), []);

  // Sincroniza si el layout del servidor se revalida (ej. router.refresh())
  React.useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // Limpia el estado inmediatamente si el usuario cierra sesión en otra pestaña
  React.useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const value = React.useMemo(() => ({ user }), [user]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = React.useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser debe utilizarse dentro de un <UserProvider>');
  }
  return context;
}
