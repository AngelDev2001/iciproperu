import {z} from 'zod';

export function isRequired(schema: z.ZodObject<any>, fieldName: string): boolean {
    const fieldSchema = schema.shape[fieldName];
    if (!fieldSchema) return false;

    return !fieldSchema.isOptional() && !fieldSchema.isNullable();
}