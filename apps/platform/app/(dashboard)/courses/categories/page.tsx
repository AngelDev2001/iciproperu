import { getCourseCategories } from '@/app/actions/course-category-actions';
import { CategoriesManager } from '@/components/courses/categories-manager';

export default async function CourseCategoriesPage() {
  const categories = await getCourseCategories();

  return (
    <div className="w-full p-4 sm:p-6">
      <CategoriesManager initialData={categories} />
    </div>
  );
}
