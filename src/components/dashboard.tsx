'use client';

import { useState } from 'react';
import type { WordCount, Post } from '@/lib/types';
import { WordChart } from './word-chart';
import { WordTable } from './word-table';
import { PostList } from './post-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Rss, BarChart, List } from 'lucide-react';
import { useSubreddit } from '@/contexts/subreddit-context';

interface RedditTrendsDashboardProps {
  initialData: WordCount[];
  posts: Post[];
}

export function RedditTrendsDashboard({ initialData, posts }: RedditTrendsDashboardProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const { selectedSubreddits } = useSubreddit();
  const topWords = initialData.slice(0, 20);

  const handleWordClick = (word: string) => {
    setSelectedWord((prevWord) => (prevWord === word ? null : word));
  };
  
  const subredditDisplayName = selectedSubreddits.length > 0
    ? selectedSubreddits.map(s => `r/${s.name}`).join(', ')
    : 'r/sustainability';

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-center text-center gap-2">
        <div className="flex items-center gap-3">
            <Leaf className="h-10 w-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">Reddit Trends</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Word frequency and recent posts from {subredditDisplayName}.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Rss className="h-5 w-5" />
                        <CardTitle>Recent Posts</CardTitle>
                    </div>
                    <CardDescription>Latest posts from the RSS feed. Click a word on the right to highlight posts.</CardDescription>
                </CardHeader>
                <CardContent className="h-[43rem] p-6">
                    <PostList posts={posts} highlightWord={selectedWord} />
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <BarChart className="h-5 w-5" />
                        <CardTitle>Most Frequent Words</CardTitle>
                    </div>
                    <CardDescription>Top 20 words. Click one to highlight relevant posts.</CardDescription>
                </CardHeader>
                <CardContent className="h-[43rem]">
                    <WordChart data={topWords} onWordClick={handleWordClick} selectedWord={selectedWord} />
                </CardContent>
            </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
            <div className="flex items-center gap-2">
              <List className="h-5 w-5" />
              <CardTitle>Full Word Count Data</CardTitle>
            </div>
            <CardDescription>A complete list of all unique words and their counts.</CardDescription>
        </CardHeader>
        <CardContent>
            <WordTable data={initialData} />
        </CardContent>
      </Card>
    </div>
  );
}
