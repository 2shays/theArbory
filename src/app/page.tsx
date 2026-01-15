'use client';

import { useEffect, useState } from 'react';
import { getWordFrequency, getPosts } from "@/lib/data";
import { RedditTrendsDashboard } from "@/components/dashboard";
import { useSubreddit } from '@/contexts/subreddit-context';
import type { Post, WordCount } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { selectedSubreddits } = useSubreddit();
  const [loading, setLoading] = useState(true);
  const [wordData, setWordData] = useState<WordCount[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const subredditsToFetch = selectedSubreddits.length > 0 ? selectedSubreddits.map(s => s.name) : ['sustainability'];
      
      const [wordResults, postResults] = await Promise.all([
        getWordFrequency(subredditsToFetch),
        getPosts(subredditsToFetch),
      ]);

      setWordData(wordResults);
      setPosts(postResults);
      setLoading(false);
    }
    fetchData();
  }, [selectedSubreddits]);

  if (loading) {
    return (
      <main className="container mx-auto p-4 md:p-8 space-y-8">
        <div className="flex flex-col items-center text-center gap-2">
            <Skeleton className="h-12 w-72" />
            <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-2">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-[43rem] w-full" />
            </div>
            <div className="lg:col-span-1 space-y-2">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-[43rem] w-full" />
            </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-4 md:p-8">
      <RedditTrendsDashboard initialData={wordData} posts={posts} />
    </main>
  );
}
