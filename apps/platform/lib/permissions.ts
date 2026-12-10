// lib/permissions.ts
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

export type ModuleKey = 'users' | 'roles' | 'courses' | 'certificates' | 'attendances';

export type ModuleActionMap = {
  users: 'view' | 'create' | 'edit' | 'suspend';
  roles: 'view' | 'create' | 'edit' | 'delete';
  courses: 'view' | 'create' | 'edit' | 'delete';
  certificates: 'view' | 'create' | 'approve' | 'delete';
  attendances: 'view' | 'create' | 'edit' | 'export';
};

export function hasUserPermission<M extends ModuleKey>(
  user: Pick<CurrentUser, 'role' | 'permissions'> | null | undefined,
  module: M,
  action: ModuleActionMap[M],
): boolean {
  if (!user) return false;
  if (user.role === 'superadmin') return true;

  const moduleActions = user.permissions?.[module];
  return Array.isArray(moduleActions) && moduleActions.includes(action);
}