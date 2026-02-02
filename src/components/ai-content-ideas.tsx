'use client';

import type { ContentIdea } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface AIContentIdeasProps {
  ideas: ContentIdea[];
}

export function AIContentIdeas({ ideas }: AIContentIdeasProps) {
  if (!ideas || ideas.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground">
        The AI could not generate any ideas. This can happen with very little data. Try again later.
      </div>
    );
  }
  return (
    <Accordion type="single" collapsible className="w-full">
      {ideas.map((idea, index) => (
        <AccordionItem value={`item-${index}`} key={index}>
          <AccordionTrigger>{idea.title}</AccordionTrigger>
          <AccordionContent>
            <p className="text-muted-foreground">{idea.description}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
