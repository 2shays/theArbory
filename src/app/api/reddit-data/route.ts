
import { NextResponse } from 'next/server';
import { getPosts } from '@/lib/data';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    // 1. Fetch the raw posts and comments for the post list view.
    const posts = await getPosts();

    // 2. Fetch the pre-computed word data directly from the database.
    const { data: wordData, error: wordError } = await supabase
      .from('word_counts')
      .select('*')
      .order('count', { ascending: false })
      .limit(1000); // Limit to a reasonable number for the UI.

    if (wordError) throw wordError;

    // 3. Return both the raw posts and the pre-computed word data.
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
