'use client';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

type SourceFromDB = {
    id: string;
    name: string;
    type: 'reddit' | 'external';
    url: string;
}

export function useSubreddits() {
  const [sources, setSources] = useState<SourceFromDB[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchSources = useCallback(async () => {
    // Don't set isLoaded to false here, to avoid screen flicker on re-fetch
    try {
      const { data, error } = await supabase.from('sources').select('*');
      if (error) throw error;
      setSources(data || []);
    } catch (error: any) {
      console.error('Error fetching sources:', error.message || error);
      setSources([]);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  const addSubreddit = async (name: string) => {
    const trimmedName = name.trim().replace(/^r\//i, '');
    if (!trimmedName || sources.find(s => s.name.toLowerCase() === trimmedName.toLowerCase())) {
      console.log('Subreddit already exists or is empty.');
      return;
    }

    try {
        const { error } = await supabase.from('sources').insert({
            name: trimmedName,
            type: 'reddit',
            url: `https://www.reddit.com/r/${trimmedName}/.rss`
        });
        if (error) throw error;
        await fetchSources();
    } catch (error: any) {
        console.error('Error adding subreddit:', error.message || error);
    }
  };

  const removeSubreddit = async (name: string) => {
    const sourceToRemove = sources.find(s => s.name.toLowerCase() === name.toLowerCase() && s.type === 'reddit');
    if (!sourceToRemove) {
      console.error('Could not find subreddit to remove.');
      return;
    }

    try {
        const { error } = await supabase.from('sources').delete().eq('id', sourceToRemove.id);
        if (error) throw error;
        await fetchSources();
    } catch (error: any) {
        console.error('Error removing subreddit:', error.message || error);
    }
  };
  
  const subreddits = sources.filter(s => s.type === 'reddit');
  const otherSources = sources.filter(s => s.type === 'external');

  return { subreddits, otherSources, addSubreddit, removeSubreddit, isLoaded };
}
