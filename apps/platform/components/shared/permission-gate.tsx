'use client';

import * as React from 'react';
import { useUser } from '@/components/providers/user-provider';
import { hasUserPermission, ModuleActionMap, ModuleKey } from '@/lib/permissions';

interface PermissionGateProps<M extends ModuleKey> {
  module: M;
  action: ModuleActionMap[M];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGate<M extends ModuleKey>({
  module,
  action,
  fallback = null,
  children,
}: PermissionGateProps<M>) {
  const { user } = useUser();

  if (!hasUserPermission(user, module, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
