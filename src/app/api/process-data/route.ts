
import { NextResponse } from 'next/server';
import { getPosts, getWordFrequency } from '@/lib/data';
import { supabase } from '@/lib/supabase';

// This endpoint is called after the main RSS sync to process the raw data.
export async function POST() {
  try {
    console.log('[Process Data] Starting data processing...');
    
    // 1. Fetch all raw posts and comments from the database.
    const posts = await getPosts();
    if (!posts || posts.length === 0) {
      console.log('[Process Data] No posts found to process.');
      return NextResponse.json({ message: 'No posts to process.' });
    }
    console.log(`[Process Data] Found ${posts.length} documents to analyze.`);

    // 2. Perform the word frequency and sentiment analysis on the server.
    const wordCounts = await getWordFrequency(posts);
    console.log(`[Process Data] Generated ${wordCounts.length} unique word counts.`);

    // 3. Clear the old data and insert the new data into the 'word_counts' table.
    // Using upsert is efficient as it will insert new words and update existing ones.
    console.log('[Process Data] Upserting word counts into the database...');
    const { error: upsertError } = await supabase.from('word_counts').upsert(wordCounts, {
        onConflict: 'word' // `word` is the primary key.
    });

    if (upsertError) {
      console.error('[Process Data] Error upserting data:', upsertError);
      throw upsertError;
    }

    console.log('[Process Data] Data processing completed successfully.');
    return NextResponse.json({ message: 'Data processed successfully.' });
  } catch (error: any) {
    console.error('[Process Data] API Error:', error);
    return NextResponse.json(
      { error: `Failed to process data. ${error.message}` },
      { status: 500 }
    );
  }
}
