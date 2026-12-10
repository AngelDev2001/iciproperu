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

function extractGrade(snapshot: unknown): string {
  if (typeof snapshot === 'number') {
    return `${snapshot} / 20`;
  }

  if (snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot)) {
    const record = snapshot as Record<string, unknown>;
    const candidate =
      record.final_grade ?? record.finalGrade ?? record.average ?? record.grade ?? record.nota;

    if (typeof candidate === 'number' || typeof candidate === 'string') {
      return `${candidate} / 20`;
    }
  }

  return 'Aprobado';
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

    const { data, error } = await supabase
      .from('certificate_requests')
      .select(
        `
        id,
        first_names,
        paternal_surname,
        maternal_surname,
        document_type,
        document_number,
        course_name,
        course_hours,
        grades_snapshot,
        certificate_code,
        status,
        approved_at,
        updated_at,
        created_at,
        courses (
          title
        )
      `,
      )
      .neq('is_deleted', true)
      .in('status', ['approved', 'issued'])
      .or(`certificate_code.ilike.${rawQuery},document_number.ilike.${rawQuery}`)
      .order('approved_at', { ascending: false, nullsFirst: false })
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

    const fullName = [data.first_names, data.paternal_surname, data.maternal_surname]
      .filter(Boolean)
      .join(' ')
      .trim()
      .toUpperCase();

    return jsonWithCors({
      success: true,
      found: true,
      data: {
        code: data.certificate_code,
        studentName: fullName || 'PARTICIPANTE',
        dni: data.document_number || rawQuery,
        programTitle: data.course_name || courseRelation?.title || 'Programa de Especialización',
        programType: 'Certificado de Especialización',
        hours: data.course_hours ? `${data.course_hours} horas lectivas` : '120 horas lectivas',
        issueDate: formatSpanishDate(data.approved_at || data.updated_at || data.created_at),
        grade: extractGrade(data.grades_snapshot),
        status: 'Válido y Verificado' as const,
      },
    });
  } catch (error) {
    console.error('Error inesperado en /api/public/certificates/verify:', error);
    return jsonWithCors({ success: false, error: 'Error interno del servidor' }, { status: 500 });
  }
}
