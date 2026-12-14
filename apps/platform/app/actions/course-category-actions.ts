'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { CourseCategory, courseCategorySchema } from '@/lib/validations/course-category';
import { assignCreateProps, assignDeleteProps, assignUpdateProps } from '@/lib/utils/audit';

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function getCourseCategories(onlyActive = false) {
  const supabase = await createClient();

  let query = supabase
    .from('course_categories')
    .select('id, name, slug, description, is_active, created_at')
    .eq('is_deleted', false)
    .order('name', { ascending: true });

  if (onlyActive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching course categories:', error);
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function saveCourseCategory(values: CourseCategory) {
  const supabase = await createClient();

  try {
    const validated = courseCategorySchema.parse(values);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''} ${user.user_metadata?.paternalSurname || ''}|${user.email}`;
    const auditData = assignCreateProps(user.id, userDetails);

    const baseSlug = slugify(validated.name);
    const uniqueSlug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

    const { data, error } = await supabase
      .from('course_categories')
      .insert([
        {
          name: validated.name.trim(),
          slug: uniqueSlug,
          description: validated.description?.trim() || null,
          is_active: validated.is_active ?? true,
          ...auditData,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/courses');
    revalidatePath('/courses/categories');
    return { success: true, data };
  } catch (error: any) {
    console.error('SERVER ERROR (saveCourseCategory):', error);
    return { success: false, error: error.message || 'Error al crear la categoría' };
  }
}

export async function updateCourseCategory(categoryId: string, values: Partial<CourseCategory>) {
  const supabase = await createClient();

  try {
    const validated = courseCategorySchema.partial().parse(values);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''}|${user.email}`;
    const auditUpdate = assignUpdateProps(user.id, userDetails);

    const payload: Record<string, any> = {
      ...auditUpdate,
    };

    if (validated.name !== undefined) {
      payload.name = validated.name.trim();
    }
    if (validated.description !== undefined) {
      payload.description = validated.description?.trim() || null;
    }
    if (validated.is_active !== undefined) {
      payload.is_active = validated.is_active;
    }

    const { error } = await supabase.from('course_categories').update(payload).eq('id', categoryId);

    if (error) throw error;

    revalidatePath('/courses');
    revalidatePath('/courses/categories');
    return { success: true };
  } catch (error: any) {
    console.error('SERVER ERROR (updateCourseCategory):', error);
    return { success: false, error: error.message || 'Error al actualizar la categoría' };
  }
}

export async function toggleCourseCategoryStatus(categoryId: string, isActive: boolean) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('course_categories')
    .update({ is_active: isActive })
    .eq('id', categoryId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/courses');
  revalidatePath('/courses/categories');
  return { success: true };
}

export async function softDeleteCourseCategory(categoryId: string) {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const auditDelete = assignDeleteProps(user.id);

    const { error } = await supabase
      .from('course_categories')
      .update({
        ...auditDelete,
      })
      .eq('id', categoryId);

    if (error) throw error;

    revalidatePath('/courses');
    revalidatePath('/courses/categories');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
