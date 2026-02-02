'use client';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface SentimentBadgeProps {
  score: number;
}

export function SentimentBadge({ score }: SentimentBadgeProps) {
  const isPositive = score > 0.05;
  const isNegative = score < -0.05;

  let sentiment: 'Positive' | 'Negative' | 'Neutral' = 'Neutral';
  let className = 'bg-muted text-muted-foreground hover:bg-muted/80';

  if (isPositive) {
    sentiment = 'Positive';
    className = 'border-transparent bg-green-600 text-white hover:bg-green-600/80';
  } else if (isNegative) {
    sentiment = 'Negative';
    className = 'border-transparent bg-red-600 text-white hover:bg-red-600/80';
  }

  return (
    <Badge className={cn(className)}>
      {sentiment}
    </Badge>
  );
}
