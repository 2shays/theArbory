'use client';

import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface SentimentBarProps {
  score: number;
}

const MIN_SCORE = -5;
const MAX_SCORE = 5;

export function SentimentBar({ score }: SentimentBarProps) {
  // Clamp the score to our expected min/max range to handle outliers
  const clampedScore = Math.max(MIN_SCORE, Math.min(MAX_SCORE, score));

  // Normalize the score to a 0-100 percentage range
  const normalizedPercentage = ((clampedScore - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100;

  const isPositive = clampedScore >= 0;
  const isNeutral = clampedScore > -0.05 && clampedScore < 0.05;

  const indicatorColor = isNeutral
    ? 'bg-muted-foreground'
    : isPositive
    ? 'bg-green-500'
    : 'bg-red-500';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="relative w-full h-2 rounded-full bg-muted overflow-hidden">
            {/* Center line */}
            <div className="absolute top-0 left-1/2 w-px h-full bg-background z-10"></div>
            {/* Indicator bar */}
            <div
              className={cn('absolute top-0 h-full', indicatorColor)}
              style={{
                left: `50%`,
                transform: `translateX(${clampedScore >= 0 ? '0' : '-100%'})`,
                width: `${Math.abs(normalizedPercentage - 50)}%`,
              }}
            ></div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" align="center">
          <p>Avg. Score: {score.toFixed(3)}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
