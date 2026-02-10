'use client';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';

type SourceFromDB = {
    id: string;
    name: string;
    type: 'reddit' | 'external';
    url: string;
}

const DEFAULT_SOURCES: Omit<SourceFromDB, 'id' | 'url'> & { url?: string }[] = [
    { name: 'sustainability', type: 'reddit' },
    { name: 'environment', type: 'reddit' },
    { name: 'climate', type: 'reddit' },
    { name: 'UNEP', type: 'external', url: 'https://www.unep.org/rss.xml' },
    { name: 'Grist', type: 'external', url: 'https://grist.org/feed/' },
    { name: 'GreenBiz', type: 'external', url: 'https://www.greenbiz.com/rss.xml' },
];

export function useSubreddits() {
  const [sources, setSources] = useState<SourceFromDB[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { toast } = useToast();

  const fetchSources = useCallback(async () => {
    try {
      const response = await fetch('/api/sources');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch sources');
      }
      const data = await response.json();
      setSources(data || []);
    } catch (error: any) {
      console.error('Error fetching sources:', error.message || error);
      toast({
        variant: 'destructive',
        title: 'Failed to load sources',
        description: error.message,
      });
      setSources([]);
    } finally {
      setIsLoaded(true);
    }
  }, [toast]);

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);
  
  const addSource = async (source: { name: string, type: 'reddit' | 'external', url?: string }) => {
    try {
      const response = await fetch('/api/sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(source),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add source');
      }
      return await response.json();

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Adding Source',
        description: error.message,
      });
      return null;
    }
  };
  
  const addDefaultSources = async () => {
    let addedCount = 0;
    for (const source of DEFAULT_SOURCES) {
      if (sources.some(s => s.name.toLowerCase() === source.name.toLowerCase() && s.type === source.type)) {
        continue;
      }
      const result = await addSource(source);
      if (result) {
        addedCount++;
      }
    }

    if (addedCount > 0) {
      toast({
        title: 'Default Sources Added',
        description: `${addedCount} new source(s) are being added.`,
      });
      await fetchSources(); // Refresh the list
    } else {
      toast({
        title: 'No New Sources to Add',
        description: 'All default sources are already in your list.',
      });
    }
  };

  const addSubreddit = async (name: string) => {
    const trimmedName = name.trim().replace(/^r\//i, '');
    if (!trimmedName) {
      toast({
          variant: 'destructive',
          title: 'Invalid Subreddit',
          description: 'Subreddit name cannot be empty.',
      });
      return;
    }

    const result = await addSource({ name: trimmedName, type: 'reddit' });
    
    if (result) {
        toast({
            title: 'Subreddit Added',
            description: `r/${trimmedName} has been added to your sources.`,
        });
        await fetchSources(); // Refresh the list
    }
  };

  const removeSubreddit = async (id: string) => {
    try {
        const response = await fetch('/api/sources', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });

        if (!response.ok) {
             const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to remove source');
        }

        toast({
            title: 'Source Removed',
            description: 'The source has been removed from your list.',
        });
        await fetchSources(); // Refresh the list
    } catch (error: any) {
        console.error('Error removing source:', error.message);
        toast({
            variant: 'destructive',
            title: 'Error Removing Source',
            description: error.message,
        });
    }
  };
  
  const subreddits = sources.filter(s => s.type === 'reddit');
  const otherSources = sources.filter(s => s.type === 'external');


  return { subreddits, otherSources, addSubreddit, removeSubreddit, isLoaded, addDefaultSources };
}
