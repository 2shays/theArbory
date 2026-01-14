import { getWordFrequency, getPosts } from "@/lib/data";
import { RedditTrendsDashboard } from "@/components/dashboard";

export default async function Home() {
  const wordData = await getWordFrequency();
  const posts = await getPosts();

  return (
    <main className="container mx-auto p-4 md:p-8">
      <RedditTrendsDashboard initialData={wordData} posts={posts} />
    </main>
  );
}
