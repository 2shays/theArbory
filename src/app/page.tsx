'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Settings } from 'lucide-react';
import { useSubreddits } from '@/hooks/use-subreddits';
import { useRemovedWords } from '@/hooks/use-removed-words';
import { RedditTrendsDashboard } from '@/components/dashboard';
import type { Post, WordCount, TopicAnalysisData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getTopicAnalysis } from '@/lib/data';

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

function DisclaimerDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Legal & Usage Disclaimer</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Legal & Usage Disclaimer</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4 text-sm text-muted-foreground">
            <h3 className="text-base font-semibold text-foreground">Social Listening Automation</h3>
            <p>This note outlines the legal and ethical framework for using automated RSS tools for internal marketing research and content strategy.</p>
            
            <h4 className="font-semibold text-foreground mt-4">1. Legality of Data Extraction</h4>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Publicly Available Data:</strong> Under current legal precedents, scraping or extracting data that is publicly accessible without a login is generally not considered a violation of the Computer Fraud and Abuse Act (CFAA).</li>
              <li><strong>Official Channels:</strong> Using Reddit's native RSS feeds (`.rss` endpoints) constitutes the use of an officially provided feature, which significantly lowers legal risk compared to aggressive scraping.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">2. Purpose: Analysis vs. Distribution</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Internal Analysis (Safe):</strong> Using data to identify trends, keyword frequency, and sentiment for internal strategy (Social Listening) falls under Fair Use (U.S. copyright law). You are transforming raw data into original insights.</li>
                <li><strong>Republishing (Risk):</strong> Legal risks increase if data is republished, used to create a competing platform, or used to build a commercial database.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">3. Terms of Service (ToS) Compliance</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Reddit:</strong> RSS is an official feature. For higher volume or commercial app development, the official Reddit API should be used to comply with their "Responsible Builder" policy.</li>
            </ul>
            
            <h4 className="font-semibold text-foreground mt-4">4. Best Practices for Compliance</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Rate Limiting:</strong> Ensure the tool pings servers at reasonable intervals (e.g., weekly) to avoid "Denial of Service" behavior.</li>
                <li><strong>No PII:</strong> Do not collect or store Personally Identifiable Information (names, locations, contact info).</li>
                <li><strong>Attribution:</strong> Maintain links back to original sources for internal reference.</li>
            </ul>

            <p className="pt-2"><strong>Conclusion:</strong> This tool is intended for non-commercial, internal research purposes. It automates the manual process of social listening, which is a standard industry practice.</p>

            <div className="border-t my-4"></div>

            <h3 className="text-base font-semibold text-foreground">Legal & Usage Disclaimer: Social Listening Automation (US & India)</h3>
            <p>This section adds the legal framework for using automated Reddit RSS tools under both US and Indian law.</p>

            <h4 className="font-semibold text-foreground mt-4">1. United States Law (Reddit's Jurisdiction)</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Public Data & CFAA:</strong> In the US, courts (e.g., hiQ Labs v. LinkedIn) have generally ruled that scraping publicly available data does not violate the Computer Fraud and Abuse Act (CFAA).</li>
                <li><strong>Fair Use:</strong> Collecting data for internal analysis and "Social Listening" is widely considered Fair Use under US copyright law, as it is transformative.</li>
                <li><strong>RSS Policy:</strong> Reddit's native RSS feeds are an official, public-facing feature.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">2. Indian Law (User Jurisdiction)</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Information Technology Act, 2000:</strong> Accessing public RSS feeds without bypassing security is generally not an offense under Section 43.</li>
                <li><strong>Copyright Act, 1957:</strong> Section 52(1)(a) provides for "Fair Dealing" for the purpose of private or personal use, including research.</li>
                <li><strong>Privacy (DPDP Act 2023):</strong> Compliant as long as the tool analyzes trends and topics rather than harvesting "Personal Data" (PII) of individuals.</li>
            </ul>

            <p className="pt-2"><strong>Conclusion:</strong> This tool is a legally defensible automated Social Listening aid for internal research in the US and India.</p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function UsageDisclaimerDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Usage & Costs</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Usage, Costs, and Free Plan Considerations</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>This application is built using several cloud services, each with its own free usage tier. While powerful, it's important to understand how your activity impacts these free limits, especially after publishing the app for wider use.</p>

            <h4 className="font-semibold text-foreground mt-4">1. Hosting (Firebase App Hosting)</h4>
            <p>Your application is hosted on Firebase App Hosting. The free tier is generous for personal projects and internal tools but is based on traffic (e.g., instance hours, data egress). High traffic could lead to costs.</p>

            <h4 className="font-semibold text-foreground mt-4">2. Database (Supabase)</h4>
            <p>The backend database for storing sources, posts, and comments is provided by Supabase. Their free tier has limits on database size, monthly API requests, and concurrent connections.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Primary Usage Driver:</strong> The biggest impact on your API quota is loading the dashboard. Each time the main page is opened or refreshed, the app fetches all recent posts and comments. Frequent use by many users can exhaust the free API request limit.</li>
              <li><strong>Database Growth:</strong> The database stores every post and comment fetched from your RSS sources. Over time, this will grow and may exceed the free storage limit (e.g., 500MB). There is currently no automated data cleanup.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">3. AI Content Generation (Google AI Platform)</h4>
            <p>The "AI-Powered Content Strategy" feature uses Google's Gemini models via the Google AI Platform. There is a free tier, but usage is measured in "tokens" (pieces of words).</p>
             <ul className="list-disc space-y-1 pl-5">
               <li><strong>Primary Usage Driver:</strong> Clicking the "Generate Ideas" button is what triggers usage. The number of tokens used depends on the total amount of text in the posts and comments being analyzed. Analyzing a large number of discussions will consume more of your free quota.</li>
            </ul>

            <div className="border-t my-4"></div>

            <h3 className="text-base font-semibold text-foreground">Monitoring Your Usage</h3>
            <p className="font-bold">It is not feasible to build an accurate usage meter directly into this app.</p>
            <p>To accurately monitor your consumption and set up billing alerts to prevent unexpected charges, you must use the official provider dashboards:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Firebase Console:</strong> For hosting usage.</li>
              <li><strong>Supabase Dashboard:</strong> For database usage and API requests.</li>
              <li><strong>Google Cloud Console:</strong> For AI model usage (Genkit/Gemini).</li>
            </ul>
             <p className="pt-2"><strong>Conclusion:</strong> This tool is optimized for internal, small-scale social listening. If you plan to scale its use, be mindful of these limits and monitor your dashboards regularly.</p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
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
          const errorData = await response.json().catch(() => ({ error: 'Failed to parse error response.' }));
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
  }, [isLoaded]);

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
  
  const isLoading = !isLoaded || isFetchingPosts || !removedWordsLoaded || (posts && isAnalyzingTopics);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex justify-end items-center gap-2 mb-4">
        <Link href="/manage-subreddits">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Manage Subreddits
          </Button>
        </Link>
        <UsageDisclaimerDialog />
        <DisclaimerDialog />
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
                    Please try again or check the subreddits you have entered. Some subreddits may not have an active RSS feed.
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
