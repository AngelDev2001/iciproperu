'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Course } from '@/lib/validations/course';
import { CourseForm } from '@/app/(dashboard)/components/courses/course-form';
import { saveCourse } from '@/app/actions/course-actions';

export default function NewCoursePage() {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleCreateCourse = (values: Course) => {
    const normalizedValues: Course = {
      ...values,
      modules: values.modules.map((mod, idx) => ({
        ...mod,
        order: idx + 1,
      })),
    };

    startTransition(async () => {
      try {
        const result = await saveCourse(normalizedValues);

        if (result.success) {
          toast.success('Curso guardado exitosamente');
          router.push('/courses');
          router.refresh();
        } else {
          toast.error(result.error || 'Ocurrió un error al guardar');
        }
      } catch {
        toast.error('Error de conexión con el servidor');
      }
    });
  };

  return <CourseForm mode="create" onSubmit={handleCreateCourse} isPending={isPending} />;
}
