import { NextResponse } from 'next/server';
import { getWordFrequency, getPosts, getTopicAnalysis } from '@/lib/data';

export async function POST(request: Request) {
  try {
    const { subreddits, removedWords } = await request.json();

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
      getTopicAnalysis(posts, removedWords || [])
    ]);

    // 3. Return all data
    return NextResponse.json({ wordData, posts, topicData });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch and process Reddit data.' },
      { status: 500 }
    );
  }
}
