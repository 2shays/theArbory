import { NextResponse } from 'next/server';
import { getWordFrequency, getPosts } from '@/lib/data';

export async function POST(request: Request) {
  try {
    const { subreddits } = await request.json();

    if (!Array.isArray(subreddits) || subreddits.length === 0) {
      return NextResponse.json(
        { error: 'Subreddits must be a non-empty array.' },
        { status: 400 }
      );
    }

    const [wordData, posts] = await Promise.all([
      getWordFrequency(subreddits),
      getPosts(subreddits),
    ]);

    return NextResponse.json({ wordData, posts });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch and process Reddit data.' },
      { status: 500 }
    );
  }
}
