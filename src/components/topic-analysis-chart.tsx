'use client';

import type { TopicAnalysisData } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, LabelList, Cell } from 'recharts';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';

interface TopicAnalysisChartProps {
  data: TopicAnalysisData[];
  onTopicClick: (topic: string) => void;
  selectedTopic: string | null;
}

const chartConfig = {
  percentageOfComments: {
    label: "% of Comments",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export function TopicAnalysisChart({ data, onTopicClick, selectedTopic }: TopicAnalysisChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Not enough data for topic analysis.
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="w-full h-full">
      <BarChart
        accessibilityLayer
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
      >
        <CartesianGrid horizontal={false} />
        <YAxis
          dataKey="topic"
          type="category"
          tickLine={false}
          axisLine={false}
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          width={120}
          tickFormatter={(value) => value.length > 15 ? `${value.substring(0, 15)}...` : value}
        />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--muted))' }}
          content={({ active, payload, label }) => {
            if (active && payload && payload.length) {
              const data = payload[0].payload as TopicAnalysisData;
              return (
                <div className="grid min-w-[12rem] gap-1.5 rounded-lg border bg-background p-2.5 text-sm shadow-xl">
                  <p className="font-medium">{label}</p>
                  <div className="grid gap-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">% of Comments:</span>
                      <span>{data.percentageOfComments}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Mentions:</span>
                      <span>{data.mentions}</span>
                    </div>
                  </div>
                </div>
              );
            }
            return null;
          }}
        />
        <Bar 
            dataKey="percentageOfComments" 
            radius={4}
            onClick={(data) => onTopicClick(data.topic)}
            className="cursor-pointer"
        >
          <LabelList
            dataKey="percentageOfComments"
            position="right"
            offset={8}
            className="fill-foreground text-xs"
            formatter={(value: number) => `${value}%`}
          />
          {data.map((entry) => (
            <Cell 
                key={`cell-${entry.topic}`} 
                fill={entry.topic === selectedTopic ? 'hsl(var(--accent))' : 'var(--color-percentageOfComments)'}
            />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
