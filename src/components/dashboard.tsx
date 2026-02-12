'use client';

import { useState, useMemo } from 'react';
import type { WordCount, Post, TopicAnalysisData, ContentIdea } from '@/lib/types';
import { WordChart } from './word-chart';
import { WordTable } from './word-table';
import { PostList } from './post-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Rss, BarChart, List, Sparkles, Loader2, GitBranch } from 'lucide-react';
import { TopicAnalysisChart } from './topic-analysis-chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { AIContentIdeas } from './ai-content-ideas';
import { generateContentIdeas } from '@/ai/flows/content-ideas-flow';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface RedditTrendsDashboardProps {
  wordData: WordCount[];
  posts: Post[];
  subreddits: string[];
  otherSources: string[];
  topicData: TopicAnalysisData[];
  removedWords: string[];
  setRemovedWords: (words: string[]) => void;
  removedWordsLoaded: boolean;
}

export function RedditTrendsDashboard({ 
    wordData, 
    posts, 
    subreddits, 
    otherSources, 
    topicData, 
    removedWords, 
    setRemovedWords, 
    removedWordsLoaded 
}: RedditTrendsDashboardProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [contentIdeas, setContentIdeas] = useState<ContentIdea[] | null>(null);
  const [isGeneratingIdeas, setIsGeneratingIdeas] = useState(false);
  const [platform, setPlatform] = useState('LinkedIn');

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
  
  const handleGenerateIdeas = async () => {
    if (!posts) return;
    setIsGeneratingIdeas(true);
    setContentIdeas(null);
    try {
      const ideas = await generateContentIdeas(posts, platform);
      setContentIdeas(ideas);
    } catch (e) {
      console.error("Error generating AI content ideas:", e);
    } finally {
      setIsGeneratingIdeas(false);
    }
  };


  const numPosts = posts.filter(p => p.type === 'post').length;
  const numComments = posts.filter(p => p.type === 'comment').length;
  const numSources = new Set(posts.map(p => p.subreddit).filter(Boolean)).size;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
            <div className="space-y-1.5 mb-4">
              <div className="flex items-center gap-2">
                  <Rss className="h-5 w-5" />
                  <CardTitle>The Grove</CardTitle>
              </div>
              <CardDescription>Latest posts and comments. Click a word or topic below to highlight.</CardDescription>
              <p className="text-sm text-muted-foreground">
                Displaying {numPosts} posts and {numComments} comments from {numSources} source{numSources !== 1 ? 's' : ''}.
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
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <GitBranch className="h-5 w-5" />
                        <CardTitle>The Branches</CardTitle>
                    </div>
                    <CardDescription>Key words and topics identified from the source data.</CardDescription>
                </CardHeader>
                <Tabs defaultValue="words" className="w-full">
                    <div className="px-6">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="words">Words</TabsTrigger>
                            <TabsTrigger value="topics">Topics</TabsTrigger>
                        </TabsList>
                    </div>
                    <CardContent className="h-[40rem] pt-4">
                        <TabsContent value="words" className="h-full mt-0">
                            <WordChart 
                                data={topWords} 
                                onWordClick={handleWordClick} 
                                selectedWord={selectedWord}
                            />
                        </TabsContent>
                        <TabsContent value="topics" className="h-full mt-0">
                            <TopicAnalysisChart 
                                data={topicData}
                                onTopicClick={handleTopicClick}
                                selectedTopic={selectedTopic}
                            />
                        </TabsContent>
                    </CardContent>
              </Tabs>
            </Card>
        </div>
      </div>
      
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
                <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <CardTitle>AI-Powered Content Strategy</CardTitle>
                </div>
                <CardDescription className="mt-1.5">Get AI-generated content ideas for different platforms based on the current Reddit discussions.</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 w-full sm:w-auto">
                <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Select Platform" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                        <SelectItem value="Blog/Article">Blog/Article</SelectItem>
                        <SelectItem value="Instagram/Facebook">Instagram/Facebook</SelectItem>
                        <SelectItem value="Twitter">Twitter</SelectItem>
                        <SelectItem value="YouTube">YouTube</SelectItem>
                    </SelectContent>
                </Select>
                <Button onClick={handleGenerateIdeas} disabled={isGeneratingIdeas || posts.length === 0} className="shrink-0 w-full sm:w-auto">
                    {isGeneratingIdeas ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Generate Ideas
                </Button>
            </div>
        </CardHeader>
        <CardContent className="min-h-[10rem]">
            {isGeneratingIdeas && (
                <div className="flex flex-col items-center justify-center h-40 gap-2 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <p>Analyzing discussions and generating ideas...</p>
                </div>
            )}
            {!isGeneratingIdeas && !contentIdeas && (
                <div className="flex items-center justify-center h-40">
                    <p className="text-center text-muted-foreground max-w-sm">
                        Click "Generate Ideas" to get 10 content topics from the AI based on the posts and comments above.
                    </p>
                </div>
            )}
            {!isGeneratingIdeas && contentIdeas && (
                <AIContentIdeas ideas={contentIdeas} />
            )}
        </CardContent>
      </Card>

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
