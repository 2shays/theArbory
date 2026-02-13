'use client';
import { useState, useEffect, useMemo } from 'react';
import { toast } from '@/hooks/use-toast';

type SourceFromDB = {
    id: string;
    name: string;
    type: 'reddit' | 'external';
    url: string;
}

interface SourcesState {
  sources: SourceFromDB[];
  isLoaded: boolean;
}

// Global state and listeners
const listeners: Array<(state: SourcesState) => void> = [];
let memoryState: SourcesState = { sources: [], isLoaded: false };

let isFetching = false;
let initialFetchDone = false;

function dispatch(partialState: Partial<SourcesState>) {
  memoryState = { ...memoryState, ...partialState };
  listeners.forEach((listener) => {
    listener(memoryState);
  });
}

// --- Action Functions ---

async function fetchSources() {
    if (isFetching) return;
    isFetching = true;
    try {
        const response = await fetch('/api/sources');
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch sources');
        }
        const data = await response.json();
        dispatch({ sources: data || [], isLoaded: true });
        initialFetchDone = true;
    } catch (error: any) {
        console.error('Error fetching sources:', error.message || error);
        toast({
            variant: 'destructive',
            title: 'Failed to load sources',
            description: error.message,
        });
        dispatch({ sources: [], isLoaded: true });
    } finally {
        isFetching = false;
    }
}

async function addSourceAPI(source: { name: string, type: 'reddit', url?: string }) {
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

export async function addSubreddit(name: string) {
    const trimmedName = name.trim().replace(/^r\//i, '');
    if (!trimmedName) {
        toast({
            variant: 'destructive',
            title: 'Invalid Subreddit',
            description: 'Subreddit name cannot be empty.',
        });
        return;
    }

    const result = await addSourceAPI({ name: trimmedName, type: 'reddit' });

    if (result) {
        toast({
            title: 'Subreddit Added',
            description: `r/${trimmedName} has been added to your sources.`,
        });
        await fetchSources();
    }
};

export async function removeSubreddit(id: string) {
    try {
        const response = await fetch(`/api/sources?id=${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to remove source');
        }

        toast({
            title: 'Source Removed',
            description: 'The source has been removed from your list.',
        });
        await fetchSources();
    } catch (error: any) {
        console.error('Error removing source:', error.message);
        toast({
            variant: 'destructive',
            title: 'Error Removing Source',
            description: error.message,
        });
    }
};

// --- The React Hook ---

export function useSubreddits() {
    const [state, setState] = useState<SourcesState>(memoryState);

    useEffect(() => {
        // Trigger the initial fetch only if it hasn't been done.
        if (!initialFetchDone) {
            fetchSources();
        }
        
        // Subscribe to the global state.
        listeners.push(setState);
        return () => {
            // Unsubscribe on cleanup.
            const index = listeners.indexOf(setState);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        };
    }, []);

    const subreddits = useMemo(() => state.sources.filter(s => s.type === 'reddit'), [state.sources]);
    const otherSources = useMemo(() => state.sources.filter(s => s.type === 'external'), [state.sources]);

    return { subreddits, otherSources, isLoaded: state.isLoaded };
}
