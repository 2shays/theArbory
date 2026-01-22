'use client';

import { useState, useMemo } from 'react';
import type { WordCount, Post, TopicAnalysisData } from '@/lib/types';
import { WordChart } from './word-chart';
import { WordTable } from './word-table';
import { PostList } from './post-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Leaf, Rss, BarChart, List, HelpCircle } from 'lucide-react';
import { TopicAnalysisChart } from './topic-analysis-chart';
import { useRemovedWords } from '@/hooks/use-removed-words';

interface RedditTrendsDashboardProps {
  wordData: WordCount[];
  posts: Post[];
  subreddits: string[];
  topicData: TopicAnalysisData[];
}

export function RedditTrendsDashboard({ wordData, posts, subreddits, topicData }: RedditTrendsDashboardProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const { removedWords, setRemovedWords, isLoaded: removedWordsLoaded } = useRemovedWords();

  const filteredWordData = useMemo(() => {
    if (!removedWordsLoaded) return [];
    const removedWordsSet = new Set(removedWords);
    return wordData.filter(w => !removedWordsSet.has(w.word));
  }, [wordData, removedWords, removedWordsLoaded]);
  
  const topWords = filteredWordData.slice(0, 20);

  const handleWordClick = (word: string) => {
    setSelectedTopic(null); // Clear topic selection
    setSelectedWord((prevWord) => (prevWord === word ? null : word));
  };
  
  const handleTopicClick = (topic: string) => {
    setSelectedWord(null); // Clear word selection
    setSelectedTopic((prevTopic) => (prevTopic === topic ? null : topic));
  };

  const numPosts = posts.filter(p => p.type === 'post').length;
  const numComments = posts.filter(p => p.type === 'comment').length;
  const numSources = subreddits.length + 4; // 4 hardcoded external feeds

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
              <CardDescription>Latest posts and comments. Click a word or topic on the right to highlight.</CardDescription>
              <p className="text-sm text-muted-foreground">
                Analyzing {numPosts} posts and {numComments} comments from {numSources} source{numSources !== 1 ? 's' : ''}.
              </p>
            </div>
            <div className="h-[43rem]">
                <PostList 
                  posts={posts} 
                  highlightWord={selectedWord} 
                  highlightTopic={selectedTopic}
                />
            </div>
        </div>

        <div className="lg:col-span-1">
          <Tabs defaultValue="words" className="w-full">
            <Card>
                <CardHeader>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="words">
                      <BarChart className="mr-2 h-4 w-4" />
                      Frequent Words
                    </TabsTrigger>
                    <TabsTrigger value="topics">
                      <HelpCircle className="mr-2 h-4 w-4" />
                      Topic Analysis
                    </TabsTrigger>
                  </TabsList>
                </CardHeader>
                <CardContent className="h-[43rem] p-6 pt-0">
                  <TabsContent value="words" className="mt-0 h-full flex flex-col pt-2">
                      <p className="text-sm text-muted-foreground mb-4 flex-shrink-0">Top 20 words. Click a bar to highlight posts in the feed.</p>
                      <div className="flex-grow">
                        <WordChart 
                          data={topWords} 
                          onWordClick={handleWordClick} 
                          selectedWord={selectedWord}
                        />
                      </div>
                  </TabsContent>
                  <TabsContent value="topics" className="mt-0 h-full flex flex-col pt-2">
                      <p className="text-sm text-muted-foreground mb-4 flex-shrink-0">Top 10 topics. Click a bar to highlight posts in the feed.</p>
                      <div className="flex-grow">
                        <TopicAnalysisChart 
                          data={topicData}
                          onTopicClick={handleTopicClick}
                          selectedTopic={selectedTopic}
                        />
                      </div>
                  </TabsContent>
                </CardContent>
            </Card>
          </Tabs>
        </div>
      </div>
      
      <Card>
        <CardHeader>
            <div className="flex items-center gap-2">
              <List className="h-5 w-5" />
              <CardTitle>Full Word Count Data</CardTitle>
            </div>
            <CardDescription>Manage the word list used for charts and analysis. Click 'Apply Changes' to update the dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
            <WordTable 
              data={wordData} 
              initialRemovedWords={removedWords}
              onUpdate={setRemovedWords}
            />
        </CardContent>
      </Card>

    </div>
  );
}
