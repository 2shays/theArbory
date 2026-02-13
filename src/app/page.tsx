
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
    const initialSyncTimestamp = syncStatus;
    
    // Step 1: Trigger the RSS sync in the database
    setSyncMessage("Step 1/3: Syncing RSS feeds...");
    const { error: rpcError } = await supabase.rpc('trigger_rss_sync');

    if (rpcError) {
      console.error("Sync Error:", rpcError);
      toast({
        variant: "destructive",
        title: "Database Sync Failed",
        description: rpcError.message,
      });
      setIsSyncing(false);
      setSyncMessage(null);
      return;
    }

    setSyncMessage("Step 2/3: Waiting for sync to complete...");

    // Step 2: Poll to check for the sync completion
    let pollCount = 0;
    const maxPolls = 24; // 2 minutes timeout

    const pollId = setInterval(async () => {
        pollCount++;
        if (pollCount > maxPolls) {
            clearInterval(pollId);
            toast({ variant: 'destructive', title: 'Sync timed out', description: 'The database sync took too long. Please try again later.' });
            setIsSyncing(false);
            setSyncMessage(null);
            return;
        }

        try {
            const res = await fetch('/api/sync-status');
            const data = await res.json();

            // If the sync timestamp has changed, the sync is done. Now process the data.
            if (data.last_success && data.last_success !== initialSyncTimestamp) {
                clearInterval(pollId);

                // Step 3: Trigger the server-side data processing
                setSyncMessage("Step 3/3: Processing data and calculating trends...");
                const processResponse = await fetch('/api/process-data', { method: 'POST' });

                if (!processResponse.ok) {
                    const errorData = await processResponse.json();
                    toast({ variant: 'destructive', title: 'Data processing failed', description: errorData.error || 'An unknown error occurred.' });
                    setIsSyncing(false);
                    setSyncMessage(null);
                    return;
                }

                setSyncMessage("Nurturing complete. Refreshing page...");
                setTimeout(() => window.location.reload(), 1500);
            }
        } catch (e) {
            console.error('Error polling sync status:', e);
            // Don't stop polling for a single network error, it might be transient.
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
      } finally {
        setIsFetchingSyncStatus(false);
      }
    };
    fetchSyncStatus();
  }, []);

  // Effect to fetch initial data on page load
  useEffect(() => {
    if (!isLoaded) return;

    const fetchData = async () => {
      setIsFetchingPosts(true);
      setError(null);
      setWordData(null);
      setPosts(null);
      try {
        // This single API call now fetches both raw posts and pre-computed word data.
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
  }, [isLoaded]); // Only depends on sources being loaded

  // Effect to run topic analysis (still on client for now)
  useEffect(() => {
    if (!posts || !removedWordsLoaded) return;

    // Defer heavy topic analysis to prevent blocking the UI thread on initial load.
    // This makes the UI, including modals, feel responsive immediately.
    const timerId = setTimeout(() => {
        const analyzeTopics = async () => {
            setIsAnalyzingTopics(true);
            try {
                const analysisResult = await getTopicAnalysis(posts, removedWords);
                setTopicData(analysisResult);
            } catch (e) {
                console.error("Error during topic analysis:", e);
                setTopicData([]);
            } finally {
                setIsAnalyzingTopics(false);
            }
        };

        analyzeTopics();
    }, 100); // A short delay is enough to let the main thread breathe.

    // Cleanup the timeout if the component unmounts or dependencies change.
    return () => clearTimeout(timerId);

  }, [posts, removedWords, removedWordsLoaded]);

  // Effect to clean up removedWords list
  useEffect(() => {
    if (wordData && removedWordsLoaded && removedWords.length > 0) {
        const allCurrentWords = new Set(wordData.map(w => w.word));
        const relevantRemovedWords = removedWords.filter(rw => allCurrentWords.has(rw));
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
          setRemovedWords={setRemovedWords}
          removedWordsLoaded={removedWordsLoaded}
        />
      )}
    </main>
  );
}
