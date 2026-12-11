
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { createSupabaseAdminClient } from '@/lib/supabase-admin';
import { getPosts } from '@/lib/data';
import { getWordFrequency, getTopicAnalysis } from '../../../../docs/server-side-analysis';

export async function POST() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Data processing is available only in local development.' }, { status: 404 });
  }

  try {
    console.log('[Process Data] Starting server-side data analysis...');
    const supabaseAdmin = createSupabaseAdminClient();
    
    // 1. Fetch all posts and comments
    const posts = await getPosts();
    if (!posts || posts.length === 0) {
      return NextResponse.json({ message: 'No posts to analyze. Skipping.' });
    }
    console.log(`[Process Data] Found ${posts.length} items to analyze.`);

    // 2. Get excluded words to pass to analysis functions
    const { data: excludedWordsData, error: excludedWordsError } = await supabase.from('excluded_words').select('word');
    if (excludedWordsError) throw excludedWordsError;
    const excludedWords = (excludedWordsData || []).map(item => item.word);

    // 3. Perform analysis
    console.log('[Process Data] Analyzing word frequency and topics...');
    const wordData = await getWordFrequency(posts, excludedWords); 
    const topicData = await getTopicAnalysis(posts, excludedWords);
    
    console.log(`[Process Data] Analysis complete. Found ${wordData.length} words and ${topicData.length} topics.`);

    // 4. Format data for Supabase upsert
    const wordAnalysisToUpsert = wordData.map(item => ({
      word_text: item.word,
      frequency_count: item.count,
      sentiment_score: item.sentiment,
    }));

    const topicAnalysisToUpsert = topicData.map(item => ({
      topic_text: item.topic,
      mention_count: item.mentions,
      unique_mentions: item.uniqueMentions,
      sentiment_score: item.sentiment,
    }));
    
    // 5. Clear old analysis data and insert new data
    console.log('[Process Data] Clearing old analysis data from database...');
    const { error: deleteWordsError } = await supabaseAdmin.from('word_analysis').delete().neq('word_text', 'placeholder');
    if (deleteWordsError) throw deleteWordsError;

    const { error: deleteTopicsError } = await supabaseAdmin.from('topic_analysis').delete().neq('topic_text', 'placeholder');
    if (deleteTopicsError) throw deleteTopicsError;

    console.log('[Process Data] Upserting new analysis data to database...');
    if (wordAnalysisToUpsert.length > 0) {
        const { error: upsertWordsError } = await supabaseAdmin.from('word_analysis').upsert(wordAnalysisToUpsert, { onConflict: 'word_text' });
        if (upsertWordsError) throw upsertWordsError;
    }

    if (topicAnalysisToUpsert.length > 0) {
        const { error: upsertTopicsError } = await supabaseAdmin.from('topic_analysis').upsert(topicAnalysisToUpsert, { onConflict: 'topic_text' });
        if (upsertTopicsError) throw upsertTopicsError;
    }

    console.log('[Process Data] Data processing successful.');
    return NextResponse.json({ message: 'Data processing successful.' });

  } catch (error: any) {
    console.error('[Process Data] API Error:', error);
    return NextResponse.json(
      { error: `An error occurred during data processing. ${error.message}` },
      { status: 500 }
    );
  }
}
