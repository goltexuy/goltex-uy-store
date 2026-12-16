'use client';

import React from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { InstagramDailyInput } from '../../utils/instagramImport';
import { TopicBreakdown } from '../../utils/instagramAiEngine';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '../ui/chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

interface InstagramAiChartsProps {
  daily: InstagramDailyInput[];
  byTopic: TopicBreakdown[];
}

const distributionConfig = {
  reach: {
    label: 'Alcance (cuentas)',
    color: '#0284C7',
  },
  views: {
    label: 'Views',
    color: '#24B3F0',
  },
} satisfies ChartConfig;

const responseConfig = {
  savesPer1kReach: {
    label: 'Saves / 1.000 alc.',
    color: '#00A650',
  },
  visitsPer1kReach: {
    label: 'Visitas / 1.000 alc.',
    color: '#0284C7',
  },
} satisfies ChartConfig;

const growthConfig = {
  profileVisits: {
    label: 'Visitas al perfil',
    color: '#0284C7',
  },
  netFollows: {
    label: 'Seguidores netos',
    color: '#00A650',
  },
} satisfies ChartConfig;

export function InstagramAiCharts({ daily, byTopic }: InstagramAiChartsProps) {
  if (daily.length === 0 && byTopic.length === 0) {
    return null;
  }

  const dailyData = daily.map((d) => ({
    date: d.fecha.slice(5),
    reach: d.accountsReached,
    views: d.views,
    profileVisits: d.profileVisits,
    netFollows: Math.max(0, d.follows - d.unfollows),
  }));

  const topicData = byTopic.slice(0, 8).map((t) => ({
    topic: t.topic.length > 16 ? `${t.topic.slice(0, 16)}…` : t.topic,
    savesPer1kReach: Number(t.savesPer1kReach.toFixed(1)),
    visitsPer1kReach: Number(t.visitsPer1kReach.toFixed(1)),
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Visualización por Pilar (Distribución · Respuesta · Crecimiento)
            </CardTitle>
            <CardDescription>
              Cada gráfico aísla un pilar distinto para no mezclar alcance pagado con respuesta orgánica ni crecimiento.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={topicData.length > 0 ? 'resp' : 'dist'}>
          <TabsList className="w-full sm:w-auto overflow-x-auto">
            <TabsTrigger value="dist">1. Distribución diaria</TabsTrigger>
            <TabsTrigger value="resp">2. Respuesta por tema</TabsTrigger>
            <TabsTrigger value="growth">3. Crecimiento diario</TabsTrigger>
          </TabsList>

          <TabsContent value="dist">
            {dailyData.length === 0 ? (
              <p className="text-xs text-[#52606D] py-8 text-center">
                Importá el CSV de rendimiento diario para ver la curva de alcance y views.
              </p>
            ) : (
              <ChartContainer config={distributionConfig} className="h-[250px] pt-2">
                <AreaChart data={dailyData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} width={48} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="var(--color-views)"
                    fill="var(--color-views)"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="reach"
                    stroke="var(--color-reach)"
                    fill="var(--color-reach)"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            )}
          </TabsContent>

          <TabsContent value="resp">
            {topicData.length === 0 ? (
              <p className="text-xs text-[#52606D] py-8 text-center">
                Importá el CSV de publicaciones para comparar Saves y Visitas por tema.
              </p>
            ) : (
              <ChartContainer config={responseConfig} className="h-[250px] pt-2">
                <BarChart data={topicData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="topic" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} width={42} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="savesPer1kReach"
                    fill="var(--color-savesPer1kReach)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="visitsPer1kReach"
                    fill="var(--color-visitsPer1kReach)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </TabsContent>

          <TabsContent value="growth">
            {dailyData.length === 0 ? (
              <p className="text-xs text-[#52606D] py-8 text-center">
                Importá el CSV de rendimiento diario para ver visitas al perfil vs. seguidores netos.
              </p>
            ) : (
              <ChartContainer config={growthConfig} className="h-[250px] pt-2">
                <BarChart data={dailyData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} width={42} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="profileVisits"
                    fill="var(--color-profileVisits)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="netFollows"
                    fill="var(--color-netFollows)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
