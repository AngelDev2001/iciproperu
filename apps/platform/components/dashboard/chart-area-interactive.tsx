'use client';

import * as React from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';

import { useIsMobile } from '@/hooks/use-mobile';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export interface ActivityChartPoint {
  date: string;
  certificates: number;
  users: number;
  attendances: number;
}

const chartConfig = {
  attendances: {
    label: 'Asistencias',
    color: 'var(--chart-1)',
  },
  certificates: {
    label: 'Certificados',
    color: 'var(--chart-2)',
  },
  users: {
    label: 'Nuevos Usuarios',
    color: 'var(--chart-3)',
  },
} satisfies ChartConfig;

export function ChartAreaInteractive({ data }: { data: ActivityChartPoint[] }) {
  const isMobile = useIsMobile();
  const [timeRange, setTimeRange] = React.useState('30d');

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange('7d');
    }
  }, [isMobile]);

  const filteredData = React.useMemo(() => {
    if (!data.length) return [];
    const days = timeRange === '90d' ? 90 : timeRange === '30d' ? 30 : 7;
    return data.slice(-days);
  }, [data, timeRange]);

  const rangeLabel =
    timeRange === '90d'
      ? 'Últimos 3 meses'
      : timeRange === '30d'
        ? 'Últimos 30 días'
        : 'Últimos 7 días';

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle className="text-base font-semibold sm:text-lg">
          Actividad Académica y Registros
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          <span className="hidden @[540px]/card:inline">
            Evolución diaria de asistencias, solicitudes de certificados y nuevos usuarios (
            {rangeLabel})
          </span>
          <span className="@[540px]/card:hidden">{rangeLabel}</span>
        </CardDescription>

        <CardAction>
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={(value) => {
              if (value) setTimeRange(value);
            }}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:px-3.5! @[767px]/card:flex"
          >
            <ToggleGroupItem value="90d" className="text-xs">
              Últimos 3 meses
            </ToggleGroupItem>
            <ToggleGroupItem value="30d" className="text-xs">
              Últimos 30 días
            </ToggleGroupItem>
            <ToggleGroupItem value="7d" className="text-xs">
              Últimos 7 días
            </ToggleGroupItem>
          </ToggleGroup>

          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="flex h-8 w-40 text-xs @[767px]/card:hidden"
              size="sm"
              aria-label="Seleccionar rango de tiempo"
            >
              <SelectValue placeholder="Últimos 30 días" />
            </SelectTrigger>
            <SelectContent className="rounded-lg">
              <SelectItem value="90d" className="rounded-md text-xs">
                Últimos 3 meses
              </SelectItem>
              <SelectItem value="30d" className="rounded-md text-xs">
                Últimos 30 días
              </SelectItem>
              <SelectItem value="7d" className="rounded-md text-xs">
                Últimos 7 días
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillAttendances" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-attendances)" stopOpacity={0.75} />
                <stop offset="95%" stopColor="var(--color-attendances)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="fillCertificates" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-certificates)" stopOpacity={0.75} />
                <stop offset="95%" stopColor="var(--color-certificates)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="fillUsers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-users)" stopOpacity={0.75} />
                <stop offset="95%" stopColor="var(--color-users)" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(`${value}T00:00:00`);
                return date.toLocaleDateString('es-PE', {
                  month: 'short',
                  day: 'numeric',
                });
              }}
            />

            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    const date = new Date(`${value}T00:00:00`);
                    return date.toLocaleDateString('es-PE', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    });
                  }}
                  indicator="dot"
                />
              }
            />

            <Area
              dataKey="attendances"
              type="natural"
              fill="url(#fillAttendances)"
              stroke="var(--color-attendances)"
              strokeWidth={2}
            />
            <Area
              dataKey="certificates"
              type="natural"
              fill="url(#fillCertificates)"
              stroke="var(--color-certificates)"
              strokeWidth={2}
            />
            <Area
              dataKey="users"
              type="natural"
              fill="url(#fillUsers)"
              stroke="var(--color-users)"
              strokeWidth={2}
            />

            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
