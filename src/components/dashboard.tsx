'use client';

import { useState } from 'react';
import type { WordCount, Post } from '@/lib/types';
import { WordChart } from './word-chart';
import { WordTable } from './word-table';
import { PostList } from './post-list';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, TableIcon, Rss, BarChart } from 'lucide-react';

interface RedditTrendsDashboardProps {
  initialData: WordCount[];
  posts: Post[];
}

export function RedditTrendsDashboard({ initialData, posts }: RedditTrendsDashboardProps) {
  const [showTable, setShowTable] = useState(false);
  const topWords = initialData.slice(0, 20);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-center text-center gap-2">
        <div className="flex items-center gap-3">
            <Leaf className="h-10 w-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">Reddit Trends</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Word frequency and recent posts from the /r/sustainability subreddit feed.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Rss className="h-5 w-5" />
                    <CardTitle>Recent Posts</CardTitle>
                </div>
                <CardDescription>Latest posts from the RSS feed. Scroll to see more.</CardDescription>
            </CardHeader>
            <CardContent>
                <PostList posts={posts} />
            </CardContent>
        </Card>

        <div className="flex flex-col gap-8">
            <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <BarChart className="h-5 w-5" />
                          <CardTitle>Most Frequent Words</CardTitle>
                        </div>
                        <CardDescription>Top 20 most mentioned words in recent posts.</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <TableIcon className="h-4 w-4" />
                        <Label htmlFor="table-toggle">Show Table</Label>
                        <Switch
                          id="table-toggle"
                          checked={showTable}
                          onCheckedChange={setShowTable}
                          aria-label="Toggle data table"
                        />
                      </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <WordChart data={topWords} />
                </CardContent>
            </Card>

            {showTable && (
                <Card>
                <CardHeader>
                    <CardTitle>Full Word Count Data</CardTitle>
                    <CardDescription>A complete list of all unique words and their counts.</CardDescription>
                </CardHeader>
                <CardContent>
                    <WordTable data={initialData} />
                </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
