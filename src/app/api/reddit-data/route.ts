
import { NextResponse } from 'next/server';
import { getPosts } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import type { WordCount, TopicAnalysisData } from '@/lib/types';

export async function POST(request: Request) {
  try {
    // 1. Fetch raw posts and comments for the list view.
    const postsPromise = getPosts();

    // 2. Fetch pre-computed word analysis data.
    const wordDataPromise = supabase
      .from('word_analysis')
      .select('word_text, frequency_count, sentiment_score')
      .order('frequency_count', { ascending: false });

    // 3. Fetch pre-computed topic analysis data.
    // NOTE: Assuming 'topic_analysis' table exists with this structure.
    const topicDataPromise = supabase
      .from('topic_analysis')
      .select('topic_text, mentions, unique_mentions, sentiment_score')
      .order('mentions', { ascending: false });

    // 4. Await all promises.
    const [
        postsResult,
        wordAnalysisResult,
        topicAnalysisResult
    ] = await Promise.all([
        postsPromise,
        wordDataPromise,
        topicDataPromise
    ]);

    if (wordAnalysisResult.error) throw wordAnalysisResult.error;
    if (topicAnalysisResult.error) throw topicAnalysisResult.error;

    // 5. Map database results to application types.
    const wordData: WordCount[] = (wordAnalysisResult.data || []).map(item => ({
      word: item.word_text,
      count: item.frequency_count,
      sentiment: item.sentiment_score,
    }));

    const topicData: TopicAnalysisData[] = (topicAnalysisResult.data || []).map(item => ({
        topic: item.topic_text,
        mentions: item.mentions,
        uniqueMentions: item.unique_mentions,
        sentiment: item.sentiment_score,
    }));

    // 6. Return all data.
    return NextResponse.json({ 
        posts: postsResult, 
        wordData: wordData || [],
        topicData: topicData || [],
    });

  } catch (error) {
    console.error('API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json(
      { error: `Failed to fetch data. ${errorMessage}` },
      { status: 500 }
    );
  }
}
