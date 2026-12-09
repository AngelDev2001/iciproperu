import { notFound } from 'next/navigation';
import { getCourseById } from '@/app/actions/course-actions';
import { EditCourseClient } from './edit-course-client';

interface EditCoursePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCoursePage({ params }: EditCoursePageProps) {
  const { id } = await params;
  const course = await getCourseById(id);

  if (!course) {
    notFound();
  }

  return <EditCourseClient courseId={id} initialData={course} />;
}
