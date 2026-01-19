'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Settings } from 'lucide-react';
import { useSubreddits } from '@/hooks/use-subreddits';
import { RedditTrendsDashboard } from '@/components/dashboard';
import type { Post, WordCount, TopicAnalysisData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-8 animate-pulse">
            <div className="flex flex-col items-center text-center gap-2">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-10 w-64" />
                </div>
                <Skeleton className="h-6 w-96" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2">
                    <div className="space-y-1.5 mb-4">
                        <Skeleton className="h-6 w-56" />
                        <Skeleton className="h-4 w-80" />
                    </div>
                    <div className="h-[43rem] p-6 space-y-4 rounded-md border">
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                </div>
                <div className="lg:col-span-1">
                     <Card>
                        <CardHeader>
                           <Skeleton className="h-6 w-48" />
                           <Skeleton className="h-4 w-64" />
                        </CardHeader>
                        <CardContent className="h-[43rem]">
                            <Skeleton className="h-full w-full" />
                        </CardContent>
                    </Card>
                </div>
            </div>
             <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-56" />
                    <Skeleton className="h-4 w-96" />
                </CardHeader>
                <CardContent className="h-96">
                    <Skeleton className="h-full w-full" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                   <Skeleton className="h-6 w-48" />
                   <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="h-[20rem]">
                    <Skeleton className="h-full w-full" />
                </CardContent>
            </Card>
        </div>
    );
}


export default function Home() {
  const { subreddits, isLoaded } = useSubreddits();
  const [wordData, setWordData] = useState<WordCount[] | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [topicData, setTopicData] = useState<TopicAnalysisData[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (subreddits.length === 0) {
      setIsLoading(false);
      setWordData([]);
      setPosts([]);
      setTopicData([]);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setWordData(null);
      setPosts(null);
      setTopicData(null);
      try {
        const response = await fetch('/api/reddit-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subreddits }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch data');
        }

        const data = await response.json();
        setWordData(data.wordData);
        setPosts(data.posts);
        setTopicData(data.topicData);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [subreddits, isLoaded]);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex justify-end mb-4">
        <Link href="/manage-subreddits">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Manage Subreddits
          </Button>
        </Link>
      </div>

      {(isLoading || !isLoaded) && <DashboardSkeleton />}
      
      {isLoaded && error && (
        <Card className="bg-destructive/10 border-destructive">
            <CardHeader>
                <CardTitle className="text-destructive">An Error Occurred</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{error}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                    Please try again or check the subreddits you have entered. Some subreddits may not have an active RSS feed.
                </p>
            </CardContent>
        </Card>
      )}

      {isLoaded && !isLoading && !error && wordData && posts && topicData && (
        <RedditTrendsDashboard 
          initialData={wordData}
          posts={posts}
          subreddits={subreddits} 
          topicData={topicData}
        />
      )}
    </main>
  );
}
