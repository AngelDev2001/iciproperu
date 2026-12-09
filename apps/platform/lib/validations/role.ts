import * as z from 'zod';

export const roleSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(3, 'El nombre del rol debe tener al menos 3 caracteres')
    .max(60, 'Máximo 60 caracteres'),
  slug: z.string().trim().optional(),
  description: z
    .string()
    .trim()
    .min(5, 'La descripción debe tener al menos 5 caracteres')
    .max(250, 'Máximo 250 caracteres'),
  status: z.enum(['active', 'inactive']).default('active'),
  permissions: z
    .record(z.string(), z.array(z.string()))
    .refine(
      (perms) => Object.values(perms).some((list) => Array.isArray(list) && list.length > 0),
      { message: 'Debes asignar al menos un permiso a este rol' },
    ),
});

export type RoleFormValues = z.infer<typeof roleSchema>;

export interface PermissionOption {
  key: string;
  label: string;
  description: string;
}

export interface PermissionModuleDefinition {
  key: string;
  title: string;
  description: string;
  options: PermissionOption[];
}

export const PERMISSION_MODULES: PermissionModuleDefinition[] = [
  {
    key: 'users',
    title: 'Usuarios',
    description: 'Gestión de cuentas, perfiles y estados de acceso.',
    options: [
      { key: 'view', label: 'Ver Lista', description: 'Consultar directorio y fichas' },
      { key: 'create', label: 'Crear', description: 'Registrar nuevos integrantes' },
      { key: 'edit', label: 'Editar', description: 'Modificar datos y roles' },
      { key: 'suspend', label: 'Suspender / Eliminar', description: 'Bloquear o dar de baja' },
    ],
  },
  {
    key: 'roles',
    title: 'Roles y Permisos',
    description: 'Configuración de cargos y matriz de seguridad.',
    options: [
      { key: 'view', label: 'Ver Lista', description: 'Consultar roles existentes' },
      { key: 'create', label: 'Crear', description: 'Definir nuevos cargos' },
      { key: 'edit', label: 'Editar', description: 'Ajustar permisos asignados' },
      { key: 'delete', label: 'Eliminar', description: 'Remover cargos sin uso' },
    ],
  },
  {
    key: 'courses',
    title: 'Cursos',
    description: 'Administración del catálogo académico y temarios.',
    options: [
      { key: 'view', label: 'Ver Lista', description: 'Visualizar programas activos' },
      { key: 'create', label: 'Crear', description: 'Publicar nuevos cursos' },
      { key: 'edit', label: 'Editar', description: 'Actualizar temario y portada' },
      { key: 'delete', label: 'Eliminar', description: 'Archivar programas del catálogo' },
    ],
  },
  {
    key: 'certificates',
    title: 'Solicitud de Certificados',
    description: 'Emisión, validación y aprobación de constancias.',
    options: [
      { key: 'view', label: 'Ver Lista', description: 'Consultar historial y PDF' },
      { key: 'create', label: 'Solicitar', description: 'Registrar nuevas solicitudes' },
      { key: 'approve', label: 'Aprobar / Rechazar', description: 'Emitir código oficial' },
      { key: 'delete', label: 'Eliminar', description: 'Anular registros pendientes' },
    ],
  },
  {
    key: 'attendances',
    title: 'Asistencias',
    description: 'Control de asistencia en sesiones virtuales y presenciales.',
    options: [
      { key: 'view', label: 'Ver Lista', description: 'Consultar reportes por sesión' },
      { key: 'create', label: 'Registrar', description: 'Tomar asistencia diaria' },
      { key: 'edit', label: 'Editar', description: 'Justificar o corregir faltas' },
      { key: 'export', label: 'Exportar', description: 'Descargar reportes consolidados' },
    ],
  },
];