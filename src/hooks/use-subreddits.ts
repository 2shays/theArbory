'use client';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';

type SourceFromDB = {
    id: string;
    name: string;
    type: 'reddit' | 'external';
    url: string;
}

const hardcodedOtherSources: SourceFromDB[] = [
    { id: 'ext-unep', name: 'UNEP', type: 'external', url: '' },
    { id: 'ext-grist', name: 'Grist', type: 'external', url: '' },
    { id: 'ext-icn', name: 'Inside Climate News', type: 'external', url: '' },
    { id: 'ext-guardian', name: 'The Guardian', type: 'external', url: '' },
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

    try {
        const response = await fetch('/api/sources', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: trimmedName }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to add subreddit');
        }
        
        toast({
            title: 'Subreddit Added',
            description: `r/${trimmedName} has been added to your sources.`,
        });
        await fetchSources(); // Refresh the list
    } catch (error: any) {
        console.error('Error adding subreddit:', error.message);
        toast({
            variant: 'destructive',
            title: 'Error Adding Subreddit',
            description: error.message,
        });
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
            title: 'Subreddit Removed',
            description: 'The source has been removed.',
        });
        await fetchSources(); // Refresh the list
    } catch (error: any) {
        console.error('Error removing subreddit:', error.message);
        toast({
            variant: 'destructive',
            title: 'Error Removing Subreddit',
            description: error.message,
        });
    }
  };
  
  const subreddits = sources.filter(s => s.type === 'reddit');
  
  // Combine sources from DB with hardcoded list, preventing duplicates.
  const dbOtherSources = sources.filter(s => s.type === 'external');
  const dbOtherSourceNames = new Set(dbOtherSources.map(s => s.name));
  const otherSources = [
    ...dbOtherSources,
    ...hardcodedOtherSources.filter(hs => !dbOtherSourceNames.has(hs.name))
  ];


  return { subreddits, otherSources, addSubreddit, removeSubreddit, isLoaded };
}
