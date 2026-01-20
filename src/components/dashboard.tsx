'use client';

import { useState } from 'react';
import type { ClassifiedWordCount, Post, TopicAnalysisData } from '@/lib/types';
import { WordChart } from './word-chart';
import { WordTable } from './word-table';
import { PostList } from './post-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Rss, BarChart, List, HelpCircle } from 'lucide-react';
import { TopicAnalysisChart } from './topic-analysis-chart';

interface RedditTrendsDashboardProps {
  wordData: ClassifiedWordCount[];
  posts: Post[];
  subreddits: string[];
  topicData: TopicAnalysisData[];
}

export function RedditTrendsDashboard({ wordData, posts, subreddits, topicData }: RedditTrendsDashboardProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  
  const semanticWords = wordData.filter(w => w.classification === 'SEMANTIC').slice(0, 20);

  const handleWordClick = (word: string) => {
    setSelectedWord((prevWord) => (prevWord === word ? null : word));
  };
  
  const numPosts = posts.filter(p => p.type === 'post').length;
  const numComments = posts.filter(p => p.type === 'comment').length;
  const numSubreddits = subreddits.length;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-center text-center gap-2">
        <div className="flex items-center gap-3">
            <Leaf className="h-10 w-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">Reddit Trends</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-3xl">
          Analyzing the top ~25 'hot' posts and their comment threads from the selected subreddits and news sources.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
            <div className="space-y-1.5 mb-4">
              <div className="flex items-center gap-2">
                  <Rss className="h-5 w-5" />
                  <CardTitle>Recent Posts & Comments</CardTitle>
              </div>
              <CardDescription>Latest posts and comments from the feeds. Click a word on the right to highlight.</CardDescription>
              <p className="text-sm text-muted-foreground">
                Analyzing {numPosts} posts and {numComments} comments from {numSubreddits} source{numSubreddits !== 1 ? 's' : ''}.
              </p>
            </div>
            <div className="h-[43rem]">
                <PostList posts={posts} highlightWord={selectedWord} />
            </div>
        </div>

        <div className="lg:col-span-1">
          <Card>
              <CardHeader>
                  <div className="flex items-center gap-2">
                      <BarChart className="h-5 w-5" />
                      <CardTitle>Most Frequent Semantic Words</CardTitle>
                  </div>
                  <CardDescription>Top 20 semantic words. Click one to highlight relevant posts.</CardDescription>
              </CardHeader>
              <CardContent className="h-[43rem]">
                  <WordChart data={semanticWords} onWordClick={handleWordClick} selectedWord={selectedWord} />
              </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              <CardTitle>Topic Analysis</CardTitle>
            </div>
            <CardDescription>Top 10 topics (bigrams and trigrams) ranked by the number of comments they appear in.</CardDescription>
        </CardHeader>
        <CardContent>
            <TopicAnalysisChart data={topicData} />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <div className="flex items-center gap-2">
              <List className="h-5 w-5" />
              <CardTitle>Full Word Count & Classification Data</CardTitle>
            </div>
            <CardDescription>A complete list of all unique words, their counts, and their AI-powered classification.</CardDescription>
        </CardHeader>
        <CardContent>
            <WordTable data={wordData} />
        </CardContent>
      </Card>

    </div>
  );
}
