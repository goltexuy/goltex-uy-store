'use client';

import React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { formatUYU } from '../../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '../ui/chart';

interface ChannelDatum {
  channel: string;
  count: number;
  units: number;
  revenue: number;
  profit: number;
}

interface TopProductDatum {
  team: string;
  title: string;
  units: number;
  revenue: number;
  cost: number;
  profit: number;
}

interface AdminDashboardChartsProps {
  byChannel: ChannelDatum[];
  topProducts: TopProductDatum[];
}

const channelChartConfig = {
  revenue: {
    label: 'Ingresos',
    color: '#0284C7',
  },
  profit: {
    label: 'Ganancia',
    color: '#00A650',
  },
} satisfies ChartConfig;

const productChartConfig = {
  revenue: {
    label: 'Ingresos',
    color: '#24B3F0',
  },
  profit: {
    label: 'Ganancia',
    color: '#00A650',
  },
} satisfies ChartConfig;

export function AdminDashboardCharts({ byChannel, topProducts }: AdminDashboardChartsProps) {
  if (byChannel.length === 0 && topProducts.length === 0) {
    return null;
  }

  const topSix = topProducts.slice(0, 6).map((p) => ({
    name: p.team.length > 14 ? `${p.team.slice(0, 14)}…` : p.team,
    revenue: p.revenue,
    profit: p.profit,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {byChannel.length > 0 && (
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Ingresos vs. Ganancia por Canal</CardTitle>
            <CardDescription>
              Comparativa visual en $U de facturación y ganancia neta según por dónde compraron.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={channelChartConfig} className="h-[240px]">
              <BarChart data={byChannel} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="channel"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={11}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  width={56}
                  tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      valueFormatter={(val) => formatUYU(val)}
                    />
                  }
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="var(--color-profit)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {topSix.length > 0 && (
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Top Camisetas: Ingresos y Ganancia</CardTitle>
            <CardDescription>
              Rendimiento en $U de las camisetas más vendidas del período.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={productChartConfig} className="h-[240px]">
              <BarChart data={topSix} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={11}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  width={56}
                  tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      valueFormatter={(val) => formatUYU(val)}
                    />
                  }
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="var(--color-profit)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
