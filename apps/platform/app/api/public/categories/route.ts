import { corsHeaders, getSupabaseAdmin, jsonWithCors } from '@/lib/api/public-helpers';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('course_categories')
      .select(
        `
        id,
        name,
        slug,
        description,
        courses (
          id,
          status,
          is_deleted
        )
      `,
      )
      .eq('is_deleted', false)
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error en API pública de categorías:', error);
      return jsonWithCors(
        { success: false, error: 'Error al obtener categorías', details: error.message },
        { status: 500 },
      );
    }

    const formatted = (data ?? []).map((cat) => {
      const activeCourses = Array.isArray(cat.courses)
        ? cat.courses.filter((c) => !c.is_deleted && c.status === 'active')
        : [];

      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        coursesCount: activeCourses.length,
      };
    });

    return jsonWithCors({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error('Error inesperado en /api/public/categories:', error);
    return jsonWithCors({ success: false, error: 'Error interno del servidor' }, { status: 500 });
  }
}
