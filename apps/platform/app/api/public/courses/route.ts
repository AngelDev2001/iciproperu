import { NextRequest } from 'next/server';
import { corsHeaders, getSupabaseAdmin, jsonWithCors } from '@/lib/api/public-helpers';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const modality = searchParams.get('modality');
    const search = searchParams.get('search')?.trim();

    const supabase = getSupabaseAdmin();

    let query = supabase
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
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .order('order', { referencedTable: 'course_modules', ascending: true });

    if (modality && ['online', 'in_person', 'hybrid'].includes(modality)) {
      query = query.eq('modality', modality);
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,course_code.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error en API pública de cursos:', error);
      return jsonWithCors(
        { success: false, error: 'Error al obtener cursos', details: error.message },
        { status: 500 },
      );
    }

    return jsonWithCors({
      success: true,
      data: data ?? [],
    });
  } catch (error) {
    console.error('Error inesperado en /api/public/courses:', error);
    return jsonWithCors({ success: false, error: 'Error interno del servidor' }, { status: 500 });
  }
}
