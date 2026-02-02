import { z } from 'zod';

export type WordCount = {
  word: string;
  count: number;
  sentiment?: number;
};

export type Post = {
  id: string;
  title: string;
  link: string;
  author?: string;
  updated: string;
  content: string;
  subreddit?: string;
  type: 'post' | 'comment';
  sourceType?: 'reddit' | 'external';
};

export type TopicAnalysisData = {
  topic: string;
  mentions: number;
  uniqueMentions: number;
  sentiment?: number;
};

export const ContentIdeaSchema = z.object({
  title: z.string().describe('The catchy title for the content idea.'),
  description: z.string().describe('A short description of why this topic is relevant and what to write about from a business perspective.'),
});

export type ContentIdea = z.infer<typeof ContentIdeaSchema>;
