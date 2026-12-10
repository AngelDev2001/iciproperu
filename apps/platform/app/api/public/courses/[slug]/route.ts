import { NextRequest } from 'next/server';
import { corsHeaders, getSupabaseAdmin, jsonWithCors } from '@/lib/api/public-helpers';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const cleanSlug = decodeURIComponent(slug || '').trim();

    if (!cleanSlug) {
      return jsonWithCors({ success: false, error: 'Código de curso requerido' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    let query = supabase
      .from('courses')
      .select(
        `
        id,
        title,
        description,
        course_code,
        image_url,
        modality,
        created_at,
        modules:course_modules (
          title,
          order
        )
      `,
      )
      .eq('is_deleted', false)
      .eq('status', 'active')
      .order('order', { referencedTable: 'course_modules', ascending: true });

    if (UUID_REGEX.test(cleanSlug)) {
      query = query.or(`id.eq.${cleanSlug},course_code.ilike.${cleanSlug}`);
    } else {
      query = query.ilike('course_code', cleanSlug);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error('Error al obtener detalle del curso:', error);
      return jsonWithCors(
        { success: false, error: 'Error al consultar el curso', details: error.message },
        { status: 500 },
      );
    }

    if (!data) {
      return jsonWithCors({ success: false, error: 'Curso no encontrado' }, { status: 404 });
    }

    return jsonWithCors({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error inesperado en /api/public/courses/[slug]:', error);
    return jsonWithCors({ success: false, error: 'Error interno del servidor' }, { status: 500 });
  }
}
