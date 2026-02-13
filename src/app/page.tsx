'use client';
import { useEffect, useState } from 'react';
import { Clock, Sprout, Loader2, GitBranch, Cuboid } from 'lucide-react';
import { useSubreddits } from '@/hooks/use-subreddits';
import { useRemovedWords } from '@/hooks/use-removed-words';
import { RedditTrendsDashboard } from '@/components/dashboard';
import type { Post, WordCount, TopicAnalysisData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getTopicAnalysis } from '@/lib/data';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/lib/supabase';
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
  const { removedWords, setRemovedWords, isLoaded: removedWordsLoaded } = useRemovedWords();
  const [wordData, setWordData] = useState<WordCount[] | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [topicData, setTopicData] = useState<TopicAnalysisData[] | null>(null);
  const [isFetchingPosts, setIsFetchingPosts] = useState(true);
  const [isAnalyzingTopics, setIsAnalyzingTopics] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [isFetchingSyncStatus, setIsFetchingSyncStatus] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncMessage("Database Syncing... This may take a few minutes.");

    const initialSyncTimestamp = syncStatus;

    const { error } = await supabase.rpc('trigger_rss_sync');

    if (error) {
      console.error("Sync Error:", error);
      toast({
        variant: "destructive",
        title: "Database Sync Failed",
        description: error.message,
      });
      setIsSyncing(false);
      setSyncMessage(null);
      return;
    }

    // Start polling to check for completion
    let pollCount = 0;
    const maxPolls = 24; // 24 polls * 5 seconds = 2 minutes timeout

    const pollId = setInterval(async () => {
        pollCount++;
        if (pollCount > maxPolls) {
            clearInterval(pollId);
            toast({ variant: 'destructive', title: 'Sync timed out', description: 'Please try again later.' });
            setIsSyncing(false);
            setSyncMessage(null);
            return;
        }

        try {
            const res = await fetch('/api/sync-status');
            const data = await res.json();
            if (data.last_success && data.last_success !== initialSyncTimestamp) {
                clearInterval(pollId);
                setSyncMessage("Database Synced. Page refreshing...");
                setTimeout(() => window.location.reload(), 1500); // Reload after a short delay
            }
        } catch (e) {
            console.error('Error polling sync status:', e);
            // Don't stop polling for a single network error.
        }
    }, 5000); // Poll every 5 seconds
  };

  // Effect to fetch sync status
  useEffect(() => {
    const fetchSyncStatus = async () => {
      setIsFetchingSyncStatus(true);
      try {
        const response = await fetch('/api/sync-status');
        if (response.ok) {
          const data = await response.json();
          if (data.last_success) {
            setSyncStatus(data.last_success);
          }
        }
      } catch (e) {
        console.error("Failed to fetch sync status", e);
        // Don't show an error for this, just fail silently.
      } finally {
        setIsFetchingSyncStatus(false);
      }
    };
    fetchSyncStatus();
  }, []);

  // Effect to fetch posts and word data when subreddits change
  useEffect(() => {
    if (!isLoaded) return;

    const fetchData = async () => {
      setIsFetchingPosts(true);
      setError(null);
      setWordData(null);
      setPosts(null);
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
      } catch (e: any) {
        setError(e.message);
      } finally {
        setIsFetchingPosts(false);
      }
    };

    fetchData();
  }, [isLoaded, subreddits]); // Re-fetch when subreddits change

  // Effect to re-run topic analysis when posts or removed words change
  useEffect(() => {
    if (!posts || !removedWordsLoaded) return;

    const analyzeTopics = async () => {
        setIsAnalyzingTopics(true);
        try {
            const analysisResult = await getTopicAnalysis(posts, removedWords);
            setTopicData(analysisResult);
        } catch (e) {
            console.error("Error during topic analysis:", e);
            setTopicData([]); // Set to empty on error
        } finally {
            setIsAnalyzingTopics(false);
        }
    };

    analyzeTopics();
  }, [posts, removedWords, removedWordsLoaded]);

  // Effect to clean up removedWords list
  useEffect(() => {
    // If we have the full word list and the list of removed words is loaded...
    if (wordData && removedWordsLoaded && removedWords.length > 0) {
        // Create a set of all words that currently exist in the data.
        const allCurrentWords = new Set(wordData.map(w => w.word));
        
        // Filter the removedWords list, keeping only the words that are still relevant.
        const relevantRemovedWords = removedWords.filter(rw => allCurrentWords.has(rw));

        // Only update state if the list has actually changed to prevent unnecessary re-renders.
        if (relevantRemovedWords.length !== removedWords.length) {
            setRemovedWords(relevantRemovedWords);
        }
    }
  }, [wordData, removedWords, removedWordsLoaded, setRemovedWords]);
  
  const isLoading = !isLoaded || isFetchingPosts || !removedWordsLoaded || (posts && isAnalyzingTopics);

  if (isSyncing) {
    return (
        <main className="flex items-center justify-center h-screen">
            <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary" />
                <p className="text-xl font-semibold animate-pulse">{syncMessage}</p>
            </div>
        </main>
    );
  }

  return (
    <main className="p-4 md:p-8">
      <div className="grid grid-cols-3 items-center mb-8 gap-4">
        {/* Left Aligned */}
        <div className="flex flex-col items-start gap-2 justify-self-start">
            <Button onClick={handleSync} disabled={isSyncing}>
              {isSyncing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sprout className="mr-2 h-4 w-4" />
              )}
              {isSyncing ? 'Nurturing...' : 'Nurture Data (Sync)'}
            </Button>
            <div className="flex items-center text-sm text-muted-foreground gap-2 h-5">
                { isFetchingSyncStatus ? (
                    <Skeleton className="h-full w-48" />
                ) : syncStatus ? (
                    <>
                        <Clock className="h-4 w-4" />
                        <span>Last Nurtured: {formatDistanceToNow(new Date(syncStatus), { addSuffix: true })}</span>
                    </>
                ) : <span className='w-48'></span>}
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
      
      {isLoaded && removedWordsLoaded && error && (
        <Card className="bg-destructive/10 border-destructive">
            <CardHeader>
                <CardTitle className="text-destructive">An Error Occurred</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{error}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                    This might be due to an issue connecting to the database. Please ensure the database is running and accessible.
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
          setRemovedWords={setRemovedWords}
          removedWordsLoaded={removedWordsLoaded}
        />
      )}
    </main>
  );
}
