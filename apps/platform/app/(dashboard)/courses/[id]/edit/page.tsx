import { notFound } from 'next/navigation';
import { getCourseById } from '@/app/actions/course-actions';
import { EditCourseClient } from './edit-course-client';
import { getCourseCategories } from '@/app/actions/course-category-actions';

interface EditCoursePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCoursePage({ params }: EditCoursePageProps) {
  const { id } = await params;
  const course = await getCourseById(id);
  const categories = await getCourseCategories(true);

  if (!course) {
    notFound();
  }

  return <EditCourseClient categories={categories} courseId={id} initialData={course} />;
}
