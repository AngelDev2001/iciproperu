import * as z from 'zod';
import { auditSchema } from '@/lib/validations/common';

export const userSchema = z.object({
  id: z.string().uuid().optional(),
  role: z.string().min(1, 'Campo obligatorio'),
  status: z.enum(['active', 'inactive', 'suspended']),
  first_names: z.string().min(2),
  paternal_surname: z.string().min(2),
  maternal_surname: z.string().min(2),
  document_type: z.enum(['dni', 'ce', 'passport']),
  document_number: z.string().min(8).max(15),
  email: z.string().email(),
  country_code: z.string().optional().nullable(),
  phone: z.string().length(9).regex(/^9/, 'El celular debe empezar con 9'),
  region: z.string(),
  province: z.string(),
  district: z.string(),
  promoter_code: z.string().min(3).optional().nullable().or(z.literal('')),
  assigned_zone: z.string().min(3).optional().nullable().or(z.literal('')),
  academic_specialty: z.string().min(3).optional().nullable().or(z.literal('')),
  academic_degree: z.string().min(2).optional().nullable().or(z.literal('')),
  student_code: z.string().min(5).optional().nullable().or(z.literal('')),
  modality: z.enum(['inperson', 'virtual']).optional().nullable(),
});

export const userBdSchema = userSchema.merge(auditSchema);

export type UserFormValues = z.infer<typeof userSchema>;