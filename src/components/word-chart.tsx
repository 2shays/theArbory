'use client';

import { useState } from 'react';
import type { WordCount } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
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


const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as WordCount;
    return (
      <div className="grid min-w-[8rem] gap-1.5 rounded-lg border bg-background p-2.5 text-sm shadow-xl">
        <p className="font-medium">{data.word}</p>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Count:</span>
          <span>{data.count}</span>
        </div>
      </div>
    );
  }

  return null;
};

const CustomBar = (props: any) => {
    const { x, y, width, height, fill, payload, onRemoveWord, onWordClick } = props;
    const [isHovered, setIsHovered] = useState(false);

    if (width <= 0) {
        return null;
    }

    const barHeight = height * 0.9;
    const barY = y + (height - barHeight) / 2;

    return (
        <g
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => onWordClick(payload.word)}
            className="cursor-pointer"
        >
            <rect 
                x={x} 
                y={barY} 
                width={width} 
                height={barHeight} 
                fill={fill} 
                rx={4} 
                ry={4} 
            />
            <text
                x={x + 8}
                y={y + height / 2}
                dominantBaseline="middle"
                className="fill-primary-foreground text-sm pointer-events-none"
            >
                {payload.word}
            </text>
            {isHovered && (
                <g 
                    className="cursor-pointer" 
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemoveWord(payload.word);
                    }}
                >
                    <XCircle 
                        x={x + width - 20} 
                        y={y + height / 2 - 8} 
                        className="h-4 w-4 fill-background text-muted-foreground hover:text-destructive" 
                    />
                </g>
            )}
        </g>
    );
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
        margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
        barCategoryGap="10%"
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
          content={<CustomTooltip />}
          trigger="hover"
        />
        <Bar 
          dataKey="count" 
          shape={(props:any) => <CustomBar {...props} onRemoveWord={onRemoveWord} onWordClick={onWordClick} />}
        >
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
