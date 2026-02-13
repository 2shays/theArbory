
import { NextResponse } from 'next/server';
import { getPosts, getWordFrequency } from '@/lib/data';

export async function POST(request: Request) {
  try {
    // 1. Fetch the raw posts and comments for the post list view.
    const posts = await getPosts();

    // 2. Perform the word frequency and sentiment analysis on the fly.
    const wordData = await getWordFrequency(posts);

    // 3. Return both the raw posts and the computed word data.
    return NextResponse.json({ wordData: wordData || [], posts });
  } catch (error) {
    console.error('API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json(
      { error: `Failed to fetch data. ${errorMessage}` },
      { status: 500 }
    );
  }
}
