import { Hero } from '@/sections/Hero';
import { FeaturedCourses } from '@/sections/FeaturedCourses';
import { Info } from '@/sections/Info';
import { Newsletter } from '@/sections/Newsletter';
import { BannerCarousel } from '@/sections/BannerCarrousel';

export default function Home() {
  return (
    <div>
      <Hero />
      <BannerCarousel />
      <FeaturedCourses />
      <Info />
      <Newsletter />
    </div>
  );
}
