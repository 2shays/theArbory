'use client';

import type { TopicAnalysisData } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, LabelList } from 'recharts';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';

interface TopicAnalysisChartProps {
  data: TopicAnalysisData[];
}

const chartConfig = {
  percentageOfComments: {
    label: "% of Comments",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export function TopicAnalysisChart({ data }: TopicAnalysisChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-muted-foreground">
        Not enough comment data to perform topic analysis.
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="w-full h-96">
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
                      <span className="text-muted-foreground">Unique Commenters:</span>
                      <span>{data.uniqueCommenters}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Avg. Depth:</span>
                      <span className="text-muted-foreground/70">Not Available</span>
                    </div>
                  </div>
                </div>
              );
            }
            return null;
          }}
        />
        <Bar dataKey="percentageOfComments" fill="var(--color-percentageOfComments)" radius={4}>
          <LabelList
            dataKey="percentageOfComments"
            position="right"
            offset={8}
            className="fill-foreground text-xs"
            formatter={(value: number) => `${value}%`}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
