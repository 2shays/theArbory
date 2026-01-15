'use client';

import type { WordCount } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, LabelList, Cell } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

interface WordChartProps {
  data: WordCount[];
  onWordClick: (word: string) => void;
  selectedWord: string | null;
}

const chartConfig = {
  count: {
    label: "Count",
    color: "hsl(var(--primary))",
  },
} satisfies import('@/components/ui/chart').ChartConfig;


export function WordChart({ data, onWordClick, selectedWord }: WordChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-96 text-muted-foreground">
                No data to display.
            </div>
        )
    }

  const sortedData = [...data].sort((a, b) => b.count - a.count);

  return (
    <ChartContainer config={chartConfig} className="w-full h-full">
      <BarChart 
        accessibilityLayer 
        data={sortedData} 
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
        <Bar dataKey="count" radius={4} cursor="pointer" onClick={(d) => onWordClick(d.word)}>
            <LabelList 
                dataKey="word" 
                position="insideLeft" 
                offset={8} 
                className="fill-primary-foreground text-sm"
                cursor="pointer"
                onClick={(d: any) => onWordClick(d.value)}
            />
            {sortedData.map((entry) => (
                <Cell 
                    key={`cell-${entry.word}`} 
                    fill={entry.word === selectedWord ? 'hsl(var(--accent))' : 'hsl(var(--primary))'}
                />
            ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
