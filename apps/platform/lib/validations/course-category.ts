import { z } from 'zod';

export const courseCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(80, 'El nombre no puede exceder 80 caracteres'),
  slug: z.string().optional(),
  description: z.string().max(250, 'Máximo 250 caracteres').nullable().optional(),
  is_active: z.boolean().default(true),
});

export type CourseCategory = z.infer<typeof courseCategorySchema>;