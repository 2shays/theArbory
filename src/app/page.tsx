import { getWordFrequency, getPosts } from "@/lib/data";
import { RedditTrendsDashboard } from "@/components/dashboard";
import type { Post, WordCount } from '@/lib/types';

export default async function Home() {
  const subredditsToFetch = ['sustainability', 'Sustainable'];
  
  const [wordData, posts] = await Promise.all([
    getWordFrequency(subredditsToFetch),
    getPosts(subredditsToFetch),
  ]);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <RedditTrendsDashboard 
        initialData={wordData} 
        posts={posts}
        subreddits={subredditsToFetch} 
      />
    </main>
  );
}
