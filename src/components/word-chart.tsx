'use client';

import type { WordCount } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

interface WordChartProps {
  data: WordCount[];
}

const chartConfig = {
  count: {
    label: "Count",
    color: "hsl(var(--primary))",
  },
} satisfies import('@/components/ui/chart').ChartConfig;


export function WordChart({ data }: WordChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-96 text-muted-foreground">
                No data to display.
            </div>
        )
    }

  return (
    <ChartContainer config={chartConfig} className="w-full h-96">
      <BarChart 
        accessibilityLayer 
        data={data} 
        margin={{ top: 5, right: 10, left: 0, bottom: 60 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="word"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          angle={-45}
          textAnchor="end"
          interval={0}
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          allowDecimals={false}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="count" fill="var(--color-count)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
