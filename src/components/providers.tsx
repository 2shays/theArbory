'use client';

import { SubredditProvider } from '@/contexts/subreddit-context';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SubredditProvider>
      {children}
    </SubredditProvider>
  );
}
