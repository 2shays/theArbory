
'use client';
import { useEffect, useState } from 'react';
import { Clock, Sprout, GitBranch } from 'lucide-react';
import { useSubreddits } from '@/hooks/use-subreddits';
import { useRemovedWords } from '@/hooks/use-removed-words';
import { RedditTrendsDashboard } from '@/components/dashboard';
import type { Post, WordCount, TopicAnalysisData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { BedrockDialog } from '@/components/legal-dialog';
import { ArborlyLogo } from '@/components/arborly-logo';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import ManageSources from '@/app/manage-subreddits/page';


function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-8 animate-pulse p-4 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 {/* Header */}
                <div className="md:col-span-2 lg:col-span-4 flex justify-between items-center">
                    <div>
                        <Skeleton className="h-8 w-48 mb-2" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-10 w-40" />
                </div>
                {/* Cards */}
                <Skeleton className="h-64 lg:col-span-2" />
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
                <Skeleton className="h-96 lg:col-span-2" />
                <Skeleton className="h-96 lg:col-span-2" />
            </div>
        </div>
    );
}

export default function Home() {
  const { subreddits, otherSources, isLoaded } = useSubreddits();
  const { removedWords, isLoaded: removedWordsLoaded } = useRemovedWords();
  const [wordData, setWordData] = useState<WordCount[] | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [topicData, setTopicData] = useState<TopicAnalysisData[] | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleNurture = () => {
    toast({
      title: 'RSS updates unavailable',
      description: 'Reddit ended access to its RSS feed on November 17, 2026. This dashboard is showing a frozen snapshot.',
    });
  };

  // Effect to fetch all data on page load
  useEffect(() => {
    if (!isLoaded || !removedWordsLoaded) return;

    const fetchData = async () => {
      setIsLoadingData(true);
      setError(null);
      try {
        const response = await fetch('/api/reddit-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'An unknown error occurred while fetching data.' }));
          throw new Error(errorData.error || `Request failed with status ${response.status}`);
        }

        const data = await response.json();
        setWordData(data.wordData);
        setPosts(data.posts);
        setTopicData(data.topicData);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchData();
  }, [isLoaded, removedWordsLoaded]);
  
  const isLoading = isLoadingData || !isLoaded || !removedWordsLoaded;

  return (
    <main className="p-4 md:p-8">
      <div className="grid grid-cols-3 items-center mb-8 gap-4">
        {/* Left Aligned */}
        <div className="flex flex-col items-start gap-2 justify-self-start">
            <Button onClick={handleNurture}>
              <Sprout className="mr-2 h-4 w-4" />
              Nurture Data (Sync)
            </Button>
            <div className="flex items-center text-sm text-muted-foreground gap-2 h-5">
                <Clock className="h-4 w-4" />
                <span>Snapshot from before November 17, 2026</span>
            </div>
        </div>

        {/* Center Aligned */}
        <div className="text-center">
            <div className="flex items-center justify-center gap-3">
                <ArborlyLogo />
                <h1 className="text-4xl font-bold">The Arborly</h1>
            </div>
            <p className="text-muted-foreground">High-Level Market Intelligence from Reddit</p>
        </div>

        {/* Right Aligned */}
        <div className="flex items-center gap-4 justify-self-end">
            <BedrockDialog />
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline">
                        <GitBranch className="mr-2 h-4 w-4" />
                        The Roots
                    </Button>
                </SheetTrigger>
                <SheetContent className="w-[500px] sm:max-w-lg overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>The Roots</SheetTitle>
                        <SheetDescription>
                           Manage the data sources for your analysis. Add or remove subreddits to refine the insights.
                        </SheetDescription>
                    </SheetHeader>
                    <ManageSources />
                </SheetContent>
            </Sheet>
        </div>
      </div>

      {isLoading && <DashboardSkeleton />}
      
      {!isLoading && error && (
        <Card className="bg-destructive/10 border-destructive">
            <CardHeader>
                <CardTitle className="text-destructive">An Error Occurred</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{error}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                    This might be due to an issue connecting to the database. Please ensure the database is running and accessible, and that you have run the required SQL command.
                </p>
            </CardContent>
        </Card>
      )}

      {!isLoading && !error && wordData && posts && topicData && (
         <RedditTrendsDashboard
          wordData={wordData}
          posts={posts}
          subreddits={subreddits.map(s => s.name)}
          otherSources={otherSources.map(s => s.name)}
          topicData={topicData}
          removedWords={removedWords}
          removedWordsLoaded={removedWordsLoaded}
        />
      )}
    </main>
  );
}
