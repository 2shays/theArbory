import { NextResponse } from 'next/server';
import { getWordFrequency, getPosts, getTopicAnalysis } from '@/lib/data';
import { classifyWords } from '@/ai/flows/classify-words-flow';
import { WordCount } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { subreddits } = await request.json();

    if (!Array.isArray(subreddits) || subreddits.length === 0) {
      return NextResponse.json(
        { error: 'Subreddits must be a non-empty array.' },
        { status: 400 }
      );
    }

    // 1. Fetch posts and comments once
    const posts = await getPosts(subreddits);

    // 2. Process the fetched data for different analyses
    const [wordData, topicData] = await Promise.all([
      getWordFrequency(posts),
      getTopicAnalysis(posts)
    ]);

    // 3. Classify words using AI - Limit to the top 200 to avoid timeouts
    const wordsToClassify = wordData.slice(0, 200).map(item => item.word);
    const classifications = await classifyWords(wordsToClassify);

    const classificationMap = new Map(classifications.map(c => [c.word, c.classification]));
    
    const classifiedWordData = wordData.map(item => ({ 
      ...item, 
      classification: classificationMap.get(item.word) || 'HYBRID' 
    }));

    // 4. Return all data
    return NextResponse.json({ classifiedWordData, posts, topicData });
  } catch (error) {
    console.error('API Error:', error);
    // Check if error is a Genkit-related error and provide more context if possible
    if (error instanceof Error && error.message.includes('Auth error')) {
       return NextResponse.json(
        { error: 'AI authentication failed. Please check your API key and permissions.' },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to fetch and process Reddit data.' },
      { status: 500 }
    );
  }
}
