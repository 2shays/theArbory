'use client';

import type { WordCount } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, LabelList, Cell } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { Button } from './ui/button';
import { XCircle } from 'lucide-react';

interface WordChartProps {
  data: WordCount[];
  onWordClick: (word: string) => void;
  selectedWord: string | null;
  onRemoveWord: (word: string) => void;
}

const chartConfig = {
  count: {
    label: "Count",
    color: "hsl(var(--primary))",
  },
} satisfies import('@/components/ui/chart').ChartConfig;


const CustomTooltip = ({ active, payload, onRemoveWord }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as WordCount;
    return (
      <div className="grid min-w-[12rem] gap-1.5 rounded-lg border bg-background p-2.5 text-sm shadow-xl">
        <div className="flex justify-between items-center gap-2">
            <p className="font-medium">{data.word}</p>
            <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={(e) => {
                e.stopPropagation();
                onRemoveWord(data.word);
            }}>
                <XCircle className="h-4 w-4" />
                <span className="sr-only">Remove word</span>
            </Button>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Count:</span>
          <span>{data.count}</span>
        </div>
      </div>
    );
  }

  return null;
};


export function WordChart({ data, onWordClick, selectedWord, onRemoveWord }: WordChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No words to display.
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
          content={<CustomTooltip onRemoveWord={onRemoveWord} />}
        />
        <Bar dataKey="count" radius={4} cursor="pointer" onClick={(d) => onWordClick(d.word)}>
            <LabelList 
                dataKey="word" 
                position="insideLeft" 
                offset={8} 
                className="fill-primary-foreground text-sm pointer-events-none"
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
