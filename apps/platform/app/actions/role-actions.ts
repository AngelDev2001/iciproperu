'use server';

import { createClient } from '@/lib/supabase/server';
import { RoleFormValues, roleSchema } from '@/lib/validations/role';
import { assignCreateProps, assignDeleteProps, assignUpdateProps } from '@/lib/utils/audit';
import { revalidatePath } from 'next/cache';
import { ZodError } from 'zod';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function formatActionError(error: unknown, fallback: string): string {
  if (error instanceof ZodError) {
    return error.issues[0]?.message || 'Datos de formulario no válidos';
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const pgError = error as { message: string; details?: string; code?: string };
    return pgError.details ? `${pgError.message} (${pgError.details})` : pgError.message;
  }
  return fallback;
}
export async function getRoles() {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('roles')
      .select('*')
      .eq('is_deleted', false)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { success: true, data: data ?? [] };
  } catch (error) {
    console.error('SERVER ERROR (getRoles):', error);
    return {
      success: false,
      error: formatActionError(error, 'Error al obtener los roles'),
      data: [],
    };
  }
}

export async function getRoleById(roleId: string) {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('roles')
      .select('*')
      .eq('id', roleId)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('SERVER ERROR (getRoleById):', error);
    return {
      success: false,
      error: formatActionError(error, 'No se encontró el rol solicitado'),
      data: null,
    };
  }
}

export async function saveRole(values: RoleFormValues) {
  const supabase = await createClient();

  try {
    const validated = roleSchema.parse(values);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Sesión no válida o expirada');

    const userDetails = `${user.user_metadata?.firstName || ''} ${user.user_metadata?.paternalSurname || ''}|${user.email}`;
    const auditData = assignCreateProps(user.id, userDetails);

    // Limpiar módulos que quedaron con array vacío
    const cleanPermissions = Object.fromEntries(
      Object.entries(validated.permissions).filter(([, perms]) => perms.length > 0),
    );

    const { data: newRole, error } = await supabase
      .from('roles')
      .insert([
        {
          name: validated.name,
          slug: validated.slug || generateSlug(validated.name),
          description: validated.description,
          status: validated.status,
          permissions: cleanPermissions,
          ...auditData,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/roles');
    return { success: true, id: newRole.id };
  } catch (error) {
    console.error('SERVER ERROR (saveRole):', error);
    return {
      success: false,
      error: formatActionError(error, 'Error desconocido al crear el rol'),
    };
  }
}

export async function updateRole(roleId: string, values: Partial<RoleFormValues>) {
  const supabase = await createClient();

  try {
    const validated = roleSchema.partial().parse(values);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''}|${user.email}`;
    const auditUpdate = assignUpdateProps(user.id, userDetails);

    const updatePayload: Record<string, unknown> = {
      ...validated,
      ...auditUpdate,
    };

    if (validated.name && !validated.slug) {
      updatePayload.slug = generateSlug(validated.name);
    }

    if (validated.permissions) {
      updatePayload.permissions = Object.fromEntries(
        Object.entries(validated.permissions).filter(([, perms]) => perms.length > 0),
      );
    }

    const { error } = await supabase.from('roles').update(updatePayload).eq('id', roleId);

    if (error) throw error;

    revalidatePath('/roles');
    revalidatePath(`/roles/${roleId}/edit`);
    return { success: true };
  } catch (error) {
    console.error('SERVER ERROR (updateRole):', error);
    return {
      success: false,
      error: formatActionError(error, 'Error al actualizar el rol'),
    };
  }
}

export async function setRoleStatus(roleId: string, status: 'active' | 'inactive') {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''}|${user.email}`;
    const auditUpdate = assignUpdateProps(user.id, userDetails);

    const { error } = await supabase
      .from('roles')
      .update({
        status,
        ...auditUpdate,
      })
      .eq('id', roleId);

    if (error) throw error;

    revalidatePath('/roles');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, 'No se pudo actualizar el estado del rol'),
    };
  }
}

export async function softDeleteRole(roleId: string) {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''}|${user.email}`;
    const auditDelete = assignDeleteProps(user.id, userDetails);

    const { error } = await supabase
      .from('roles')
      .update({
        ...auditDelete,
      })
      .eq('id', roleId);

    if (error) throw error;

    revalidatePath('/roles');
    return { success: true };
  } catch (error) {
    console.error('SERVER ERROR (softDeleteRole):', error);
    return {
      success: false,
      error: formatActionError(error, 'Error al eliminar el rol'),
    };
  }
}

export interface RoleOption {
  slug: string;
  name: string;
}

export async function getActiveRoles(): Promise<RoleOption[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('roles')
    .select('slug, name')
    .eq('is_deleted', false)
    .eq('status', 'active')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error al obtener roles activos:', error);
    return [];
  }

  return data ?? [];
}
