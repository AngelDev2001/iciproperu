import { getCourseCategories } from '@/app/actions/course-category-actions';
import { CreateCourseClient } from '@/components/courses/create-course-client';

export default async function NewCoursePage() {
  const categories = await getCourseCategories(true);

  return <CreateCourseClient categories={categories} />;
}
