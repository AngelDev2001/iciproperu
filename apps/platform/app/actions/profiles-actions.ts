'use server';

import { createClient } from '@/lib/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { UserFormValues, userSchema } from '@/lib/validations/user';
import { revalidatePath } from 'next/cache';
import { ZodError } from 'zod';

function getSupabaseAdmin() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}

async function requireAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('No autorizado: sesión no válida o expirada');
  }

  return { supabase, user };
}

function formatActionError(error: unknown, fallback: string): string {
  if (error instanceof ZodError) {
    return error.issues[0]?.message || 'Datos de formulario no válidos';
  }
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }
  return fallback;
}

export async function getUsers() {
  try {
    await requireAuthenticatedUser();
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('is_deleted', false)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return {
      success: false,
      error: formatActionError(error, 'Error al obtener usuarios'),
      data: [],
    };
  }
}

export async function getUserById(userId: string) {
  try {
    await requireAuthenticatedUser();
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    return {
      success: false,
      error: formatActionError(error, 'Usuario no encontrado'),
      data: null,
    };
  }
}

export async function saveUser(values: UserFormValues) {
  try {
    const { user: adminUser } = await requireAuthenticatedUser();
    const validated = userSchema.parse(values);
    const supabaseAdmin = getSupabaseAdmin();

    const { assigned_zone: _assignedZone, ...profileFields } = validated;

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: validated.email,
      password: validated.document_number,
      email_confirm: true,
      user_metadata: {
        role: validated.role,
        status: validated.status,
        document_type: validated.document_type,
        document_number: validated.document_number,
        first_names: validated.first_names,
        paternal_surname: validated.paternal_surname,
        maternal_surname: validated.maternal_surname,
        country_code: validated.country_code ?? '+51',
        phone: validated.phone,
        region: validated.region,
        province: validated.province,
        district: validated.district,
        promoter_code: validated.promoter_code || null,
        student_code: validated.student_code || null,
        modality: validated.modality || null,
        academic_specialty: validated.academic_specialty || null,
        academic_degree: validated.academic_degree || null,
      },
    });

    if (authError) throw authError;

    const adminDetails = `${adminUser.user_metadata?.first_names || ''}|${adminUser.email}`;

    const profileWithAudit = {
      ...profileFields,
      promoter_code: validated.promoter_code || null,
      student_code: validated.student_code || null,
      modality: validated.modality || null,
      academic_specialty: validated.academic_specialty || null,
      academic_degree: validated.academic_degree || null,
      id: authData.user.id,
      created_by: adminUser.id,
      updated_by: adminDetails,
      updated_at: new Date().toISOString(),
      is_deleted: false,
    };

    // Usamos upsert porque el trigger on_auth_user_created ya creó la fila base
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert(profileWithAudit, { onConflict: 'id' });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      throw profileError;
    }

    if (validated.status !== 'active') {
      await supabaseAdmin.auth.admin.updateUserById(authData.user.id, {
        ban_duration: '876000h',
      });
    }

    revalidatePath('/users');
    return { success: true, id: authData.user.id };
  } catch (error) {
    console.error('ERROR DETECTADO EN SERVIDOR (saveUser):', error);
    return {
      success: false,
      error: formatActionError(error, 'Error inesperado al registrar usuario'),
    };
  }
}

export async function updateUser(userId: string, values: Partial<UserFormValues>) {
  try {
    const { supabase, user: adminUser } = await requireAuthenticatedUser();
    const validated = userSchema.partial().parse(values);
    const supabaseAdmin = getSupabaseAdmin();

    const updateData = {
      ...validated,
      updated_by: adminUser.id,
    };

    const { error } = await supabase.from('profiles').update(updateData).eq('id', userId);
    if (error) throw error;

    // Sincronizar rol y estado de acceso en Supabase Auth si cambiaron
    const authUpdates: {
      user_metadata?: { role: string };
      ban_duration?: string;
    } = {};

    if (validated.role) {
      authUpdates.user_metadata = { role: validated.role };
    }
    if (validated.status) {
      authUpdates.ban_duration = validated.status === 'active' ? 'none' : '876000h';
    }

    if (Object.keys(authUpdates).length > 0) {
      await supabaseAdmin.auth.admin.updateUserById(userId, authUpdates);
    }

    revalidatePath('/users');
    revalidatePath(`/users/${userId}/edit`);
    return { success: true };
  } catch (error) {
    console.error('Update Error (updateUser):', error);
    return {
      success: false,
      error: formatActionError(error, 'Error al actualizar el usuario'),
    };
  }
}

export async function softDeleteUser(userId: string) {
  try {
    const { supabase, user: adminUser } = await requireAuthenticatedUser();
    const supabaseAdmin = getSupabaseAdmin();

    const { error } = await supabase
      .from('profiles')
      .update({
        is_deleted: true,
        status: 'inactive',
        updated_by: adminUser.id,
      })
      .eq('id', userId);

    if (error) throw error;

    // Revocar acceso en Auth al eliminar lógicamente
    await supabaseAdmin.auth.admin.updateUserById(userId, {
      ban_duration: '876000h',
    });

    revalidatePath('/users');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, 'Error al eliminar el usuario'),
    };
  }
}

export async function setUserStatus(userId: string, status: 'active' | 'inactive' | 'suspended') {
  try {
    const { supabase, user: adminUser } = await requireAuthenticatedUser();
    const supabaseAdmin = getSupabaseAdmin();

    const { error } = await supabase
      .from('profiles')
      .update({ status, updated_by: adminUser.id })
      .eq('id', userId);

    if (error) throw error;

    await supabaseAdmin.auth.admin.updateUserById(userId, {
      ban_duration: status === 'active' ? 'none' : '876000h',
    });

    revalidatePath('/users');
    return { success: true, error: null };
  } catch (error) {
    const message = formatActionError(error, 'No se pudo actualizar el estado');
    return { success: false, error: message };
  }
}
