import { getCourses } from '@/app/actions/course-actions';
import { CoursesCatalog } from '@/app/(dashboard)/components/courses/courses-catalog';

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <div className="w-full p-4 sm:p-6">
      <CoursesCatalog initialData={courses} />
    </div>
  );
}
