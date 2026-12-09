import dayjs from 'dayjs';
import { getCertificates } from '@/app/actions/certificate-actions';
import { getCourses } from '@/app/actions/course-actions';
import { getUsers } from '@/app/actions/profiles-actions';
import { DashboardMetrics, SectionCards } from '@/app/(dashboard)/components/section-cards';
import {
  ActivityChartPoint,
  ChartAreaInteractive,
} from '@/app/(dashboard)/components/chart-area-interactive';
import { RecentUsersTable } from '@/app/(dashboard)/components/dashboard/recent-users-table';

export default async function DashboardPage() {
  const [usersRes, courses, certsRes] = await Promise.all([
    getUsers(),
    getCourses(),
    getCertificates(),
  ]);

  const users = usersRes.success && usersRes.data ? usersRes.data : [];
  const certificates = certsRes.success && certsRes.data ? certsRes.data : [];
  const coursesList = Array.isArray(courses) ? courses : [];

  const now = dayjs();
  const startOfMonth = now.startOf('month');

  // 1. Métricas consolidadas
  const metrics: DashboardMetrics = {
    users: {
      total: users.length,
      active: users.filter((u) => u.status === 'active').length,
      newThisMonth: users.filter((u) => u.created_at && dayjs(u.created_at).isAfter(startOfMonth))
        .length,
    },
    courses: {
      total: coursesList.length,
      active: coursesList.filter((c) => (c.status ?? 'active').toLowerCase() === 'active').length,
      virtualCount: coursesList.filter((c) => c.modality === 'online').length,
    },
    certificates: {
      total: certificates.length,
      pending: certificates.filter((c) => c.status === 'pending').length,
      approved: certificates.filter((c) => c.status === 'approved').length,
    },
    // Datos simulados para el módulo de Asistencias
    attendance: {
      rate: 92.4,
      todayPresent: 48,
      todayExpected: 52,
      trend: 3.8,
    },
  };

  // 2. Serie histórica de los últimos 90 días para el gráfico
  const usersByDay = new Map<string, number>();
  users.forEach((u) => {
    if (!u.created_at) return;
    const key = dayjs(u.created_at).format('YYYY-MM-DD');
    usersByDay.set(key, (usersByDay.get(key) ?? 0) + 1);
  });

  const certsByDay = new Map<string, number>();
  certificates.forEach((c) => {
    if (!c.created_at) return;
    const key = dayjs(c.created_at).format('YYYY-MM-DD');
    certsByDay.set(key, (certsByDay.get(key) ?? 0) + 1);
  });

  const chartData: ActivityChartPoint[] = Array.from({ length: 90 }, (_, idx) => {
    const day = now.subtract(89 - idx, 'day');
    const dateKey = day.format('YYYY-MM-DD');
    const dayOfWeek = day.day(); // 0 = domingo, 6 = sábado

    // Simulación determinística de asistencias (mayor en días de clase, menor los domingos)
    const baseAttendance = dayOfWeek === 0 ? 6 : dayOfWeek === 6 ? 28 : 18;
    const variation = ((idx * 7 + day.date() * 3) % 11) - 4;

    return {
      date: dateKey,
      users: usersByDay.get(dateKey) ?? 0,
      certificates: certsByDay.get(dateKey) ?? 0,
      attendances: Math.max(0, baseAttendance + variation),
    };
  });

  return (
    <div className="flex w-full flex-col gap-6 p-4 sm:p-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">
          Panel General
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Resumen operativo de usuarios, programas académicos, certificaciones y asistencias.
        </p>
      </div>

      <SectionCards metrics={metrics} />

      <ChartAreaInteractive data={chartData} />

      <RecentUsersTable users={users} />
    </div>
  );
}
