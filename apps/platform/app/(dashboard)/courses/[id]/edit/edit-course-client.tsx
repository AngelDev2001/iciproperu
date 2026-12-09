'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { updateCourse } from '@/app/actions/course-actions';
import { Course } from '@/lib/validations/course';
import { CourseForm } from '@/app/(dashboard)/components/courses/course-form';

interface EditCourseClientProps {
  courseId: string;
  initialData: Partial<Course>;
}

export function EditCourseClient({ courseId, initialData }: EditCourseClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleUpdateCourse = (values: Course) => {
    const normalizedValues: Course = {
      ...values,
      modules: values.modules.map((mod, idx) => ({
        ...mod,
        order: idx + 1,
      })),
    };

    startTransition(async () => {
      try {
        const result = await updateCourse(courseId, normalizedValues);

        if (result.success) {
          toast.success('Curso actualizado exitosamente');
          router.push('/courses');
          router.refresh();
        } else {
          toast.error(result.error || 'Ocurrió un error al actualizar');
        }
      } catch {
        toast.error('Error de conexión con el servidor');
      }
    });
  };

  return (
    <CourseForm
      mode="edit"
      initialData={initialData}
      onSubmit={handleUpdateCourse}
      isPending={isPending}
    />
  );
}
