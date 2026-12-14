'use server';

import { createClient } from '@/lib/supabase/server';
import { courseSchema } from '@/lib/validations/course';
import { revalidatePath } from 'next/cache';
import { assignCreateProps, assignDeleteProps, assignUpdateProps } from '@/lib/utils/audit';

async function uploadImage(file: File) {
  const supabase = await createClient();

  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('course-covers')
    .upload(filePath, file);

  if (uploadError) {
    throw new Error(`Error al subir imagen: ${uploadError.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('course-covers').getPublicUrl(filePath);

  return publicUrl;
}

export async function saveCourse(values: any) {
  const supabase = await createClient();

  try {
    const { image_url, modules, course_code: _ignoredCode, ...rest } = values;
    let finalImageUrl = image_url;

    const isFile =
      image_url &&
      typeof image_url === 'object' &&
      ('name' in image_url || image_url instanceof File);

    if (isFile) {
      finalImageUrl = await uploadImage(image_url);
    }

    const validated = courseSchema.parse({
      ...rest,
      modules,
      image_url: finalImageUrl,
    });

    const { modules: _validatedModules, course_code: _code, ...coursePayload } = validated;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''} ${user.user_metadata?.paternalSurname || ''}|${user.email}`;
    const auditData = assignCreateProps(user.id, userDetails);

    const { data: newCourse, error: courseError } = await supabase
      .from('courses')
      .insert([
        {
          ...coursePayload,
          category_id: coursePayload.category_id || null,
          image_url: finalImageUrl ?? null,
          ...auditData,
        },
      ])
      .select()
      .single();

    if (courseError) throw courseError;

    if (modules && modules.length > 0) {
      const modulesWithRelation = modules.map((module: any, index: number) => ({
        title: module.title,
        course_id: newCourse.id,
        order: index + 1,
        ...auditData,
      }));

      const { error: modulesError } = await supabase
        .from('course_modules')
        .insert(modulesWithRelation);

      if (modulesError) {
        await supabase.from('courses').delete().eq('id', newCourse.id);
        throw modulesError;
      }
    }

    revalidatePath('/courses');
    return { success: true, id: newCourse.id };
  } catch (error: any) {
    console.error('SERVER ERROR (saveCourse):', error);
    return { success: false, error: error.message || 'Error desconocido' };
  }
}

export async function updateCourse(courseId: string, values: any) {
  const supabase = await createClient();

  try {
    const { image_url, modules, course_code: _ignoredCode, ...rest } = values;
    let finalImageUrl = image_url;

    const isFile =
      image_url &&
      typeof image_url === 'object' &&
      ('name' in image_url || image_url instanceof File);

    if (isFile) {
      finalImageUrl = await uploadImage(image_url);
    }

    const validated = courseSchema.partial().parse({
      ...rest,
      modules,
      image_url: finalImageUrl,
    });

    const { modules: validatedModules, course_code: _code, ...courseData } = validated;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const userDetails = `${user.user_metadata?.firstName || ''}|${user.email}`;
    const auditUpdate = assignUpdateProps(user.id, userDetails);

    const { error: courseError } = await supabase
      .from('courses')
      .update({
        ...courseData,
        category_id: courseData.category_id ?? null,
        image_url: finalImageUrl ?? null,
        ...auditUpdate,
      })
      .eq('id', courseId);

    if (courseError) throw courseError;

    if (validatedModules) {
      await supabase.from('course_modules').delete().eq('course_id', courseId);

      const modulesWithRelation = validatedModules.map((module, index) => ({
        title: module.title,
        course_id: courseId,
        order: index + 1,
        ...auditUpdate,
      }));

      const { error: modulesError } = await supabase
        .from('course_modules')
        .insert(modulesWithRelation);

      if (modulesError) throw modulesError;
    }

    revalidatePath('/courses');
    revalidatePath(`/courses/${courseId}/edit`);
    return { success: true };
  } catch (error: any) {
    console.error('SERVER ERROR (updateCourse):', error);
    return { success: false, error: error.message || 'Error al actualizar el curso' };
  }
}

export async function softDeleteCourse(courseId: string) {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('No autorizado');

    const auditDelete = assignDeleteProps(user.id);

    const { error } = await supabase
      .from('courses')
      .update({
        ...auditDelete,
      })
      .eq('id', courseId);

    if (error) throw error;

    revalidatePath('/courses');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function setStatusCourse(courseId: string, status: string) {
  const supabase = await createClient();

  const { error } = await supabase.from('courses').update({ status }).eq('id', courseId);

  if (!error) revalidatePath('/courses');
  return { error };
}

export async function getActiveCourses() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('courses')
    .select('id, title')
    .eq('is_deleted', false)
    .order('title', { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function getCourseModules(courseId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('course_modules')
    .select('title, order')
    .eq('course_id', courseId)
    .order('order', { ascending: true });

  if (error) {
    console.error('Error fetching modules:', error);
    throw new Error(error.message);
  }

  return data;
}

export async function getCourses() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('courses')
    .select(
      `
      id,
      title,
      description,
      course_code,
      category_id,
      image_url,
      modality,
      status,
      internal_observations,
      created_at,
      category:course_categories (
        id,
        name,
        slug
      ),
      modules:course_modules (
        title,
        order
      )
    `,
    )
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .order('order', { referencedTable: 'course_modules', ascending: true });

  if (error) {
    console.error('Error fetching courses:', error);
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getCourseById(courseId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('courses')
    .select(
      `
      id,
      title,
      description,
      course_code,
      category_id,
      image_url,
      modality,
      status,
      internal_observations,
      category:course_categories (
        id,
        name,
        slug
      ),
      modules:course_modules (
        title,
        order
      )
    `,
    )
    .eq('id', courseId)
    .eq('is_deleted', false)
    .order('order', { referencedTable: 'course_modules', ascending: true })
    .single();

  if (error) {
    console.error('Error fetching course by id:', error);
    return null;
  }

  return data;
}
