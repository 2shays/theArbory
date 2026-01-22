import { NextResponse } from 'next/server';
import { getWordFrequency, getPosts } from '@/lib/data';

export async function POST(request: Request) {
  try {
    // Note: removedWords is no longer needed here as topic analysis is on client
    const { subreddits } = await request.json();

    if (!Array.isArray(subreddits) || subreddits.length === 0) {
      return NextResponse.json(
        { error: 'Subreddits must be a non-empty array.' },
        { status: 400 }
      );
    }

    // 1. Fetch posts and comments once
    const posts = await getPosts(subreddits);

    // 2. Only get word frequency. Topic analysis is now on the client.
    const wordData = await getWordFrequency(posts);

    // 3. Return posts and word data
    return NextResponse.json({ wordData, posts });
  } catch (error) {
    console.error('API Error:', error);
    // Be more specific about the error if possible
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json(
      { error: `Failed to fetch and process Reddit data. ${errorMessage}` },
      { status: 500 }
    );
  }
}
