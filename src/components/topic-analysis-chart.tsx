'use client';

import type { TopicAnalysisData } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import { SentimentBadge } from './sentiment-badge';

interface TopicAnalysisChartProps {
  data: TopicAnalysisData[];
  onTopicClick: (topic: string) => void;
  selectedTopic: string | null;
}

const chartConfig = {
  mentions: {
    label: "Total Mentions",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;


const CustomTopicBar = (props: any) => {
    const { x, y, width, height, fill, payload, onTopicClick } = props;

    if (width <= 0) {
        return null;
    }

    const barHeight = height * 0.9;
    const barY = y + (height - barHeight) / 2;

    return (
        <g
            onClick={() => onTopicClick(payload.topic)}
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
                {payload.topic}
            </text>
        </g>
    );
};

export function TopicAnalysisChart({ data, onTopicClick, selectedTopic }: TopicAnalysisChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Not enough data for topic analysis.
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => b.mentions - a.mentions);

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
          dataKey="topic"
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
          content={({ active, payload, label }) => {
            if (active && payload && payload.length) {
              const data = payload[0].payload as TopicAnalysisData;
              const sentimentScore = data.sentiment ?? 0;
              return (
                <div className="grid min-w-[12rem] gap-2 rounded-lg border bg-background p-2.5 text-sm shadow-xl">
                  <p className="font-medium">{data.topic}</p>
                  <div className="grid gap-1.5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Mentions:</span>
                      <span>{data.mentions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Unique Posts/Comments:</span>
                      <span>{data.uniqueMentions}</span>
                    </div>
                     <div className="grid gap-1.5">
                      <span className="text-muted-foreground">Avg. Sentiment</span>
                      <SentimentBadge score={sentimentScore} />
                    </div>
                  </div>
                </div>
              );
            }
            return null;
          }}
        />
        <Bar 
            dataKey="mentions" 
            shape={(props:any) => <CustomTopicBar {...props} onTopicClick={onTopicClick} />}
        >
          {sortedData.map((entry) => (
            <Cell 
                key={`cell-${entry.topic}`} 
                fill={entry.topic === selectedTopic ? 'hsl(var(--primary))' : 'var(--color-mentions)'}
            />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
