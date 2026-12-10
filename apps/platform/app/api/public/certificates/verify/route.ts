import { NextRequest } from 'next/server';
import { corsHeaders, getSupabaseAdmin, jsonWithCors } from '@/lib/api/public-helpers';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

function formatSpanishDate(dateStr?: string | null): string {
  if (!dateStr) return 'No especificada';
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Lima',
  }).format(new Date(dateStr));
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQuery = (searchParams.get('q') || searchParams.get('codigo') || '')
      .trim()
      .toUpperCase();

    if (!rawQuery) {
      return jsonWithCors(
        { success: false, error: 'Debes ingresar un código de certificado o DNI' },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();

    // 1. Buscar si el DNI/documento existe en profiles para obtener sus user_id
    const { data: matchingProfiles } = await supabase
      .from('profiles')
      .select('id, first_names, paternal_surname, maternal_surname, document_number')
      .ilike('document_number', rawQuery);

    const profileIds = (matchingProfiles ?? []).map((p) => p.id);

    // 2. Construir condiciones de búsqueda en certificate_requests
    const orFilters = [`certificate_code.ilike.${rawQuery}`, `document_number.ilike.${rawQuery}`];

    if (profileIds.length > 0) {
      orFilters.push(`user_id.in.(${profileIds.join(',')})`);
    }

    const { data, error } = await supabase
      .from('certificate_requests')
      .select(
        `
        id,
        user_id,
        certificate_code,
        student_name,
        document_number,
        program_type,
        hours,
        grade,
        issued_at,
        updated_at,
        status,
        courses (
          title
        ),
        profiles (
          first_names,
          paternal_surname,
          maternal_surname,
          document_number
        )
      `,
      )
      .neq('is_deleted', true)
      .in('status', ['approved', 'issued'])
      .or(orFilters.join(','))
      .order('issued_at', { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error consultando certificado:', error);
      return jsonWithCors(
        {
          success: false,
          error: 'Error al consultar el registro académico',
          details: error.message,
        },
        { status: 500 },
      );
    }

    if (!data) {
      return jsonWithCors({ success: true, found: false, data: null }, { status: 200 });
    }

    const courseRelation = Array.isArray(data.courses) ? data.courses[0] : data.courses;
    const profileRelation = Array.isArray(data.profiles) ? data.profiles[0] : data.profiles;

    const fullNameFromProfile = profileRelation
      ? `${profileRelation.first_names || ''} ${profileRelation.paternal_surname || ''} ${profileRelation.maternal_surname || ''}`.trim()
      : '';

    return jsonWithCors({
      success: true,
      found: true,
      data: {
        code: data.certificate_code,
        studentName: (data.student_name || fullNameFromProfile || 'PARTICIPANTE').toUpperCase(),
        dni: data.document_number || profileRelation?.document_number || rawQuery,
        programTitle: courseRelation?.title || 'Programa de Especialización',
        programType: data.program_type || 'Certificado de Especialización',
        hours: data.hours ? `${data.hours} horas lectivas` : '120 horas lectivas',
        issueDate: formatSpanishDate(data.issued_at || data.updated_at),
        grade: data.grade ? `${data.grade} / 20` : 'Aprobado',
        status: 'Válido y Verificado' as const,
      },
    });
  } catch (error) {
    console.error('Error inesperado en /api/public/certificates/verify:', error);
    return jsonWithCors({ success: false, error: 'Error interno del servidor' }, { status: 500 });
  }
}
