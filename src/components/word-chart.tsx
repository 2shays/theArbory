'use client';

import type { WordCount } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, LabelList } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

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
    <ChartContainer config={chartConfig} className="w-full h-[43rem]">
      <BarChart 
        accessibilityLayer 
        data={data} 
        layout="vertical"
        margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
      >
        <CartesianGrid horizontal={false} />
        <YAxis
          dataKey="word"
          type="category"
          tickLine={false}
          axisLine={false}
          tick={false}
          width={0}
        />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          allowDecimals={false}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--muted))' }}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="count" fill="var(--color-count)" radius={4}>
            <LabelList 
                dataKey="word" 
                position="insideLeft" 
                offset={8} 
                className="fill-primary-foreground text-sm"
            />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
