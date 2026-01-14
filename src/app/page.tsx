import { getWordFrequency } from "@/lib/data";
import { RedditTrendsDashboard } from "@/components/dashboard";

export default async function Home() {
  const wordData = await getWordFrequency();

  return (
    <main className="container mx-auto p-4 md:p-8">
      <RedditTrendsDashboard initialData={wordData} />
    </main>
  );
}
