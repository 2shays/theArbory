'use client';
import { useState, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

// --- Global State Management ---
type RemovedWordsState = {
  words: string[];
  isLoaded: boolean;
};

const listeners: Array<(state: RemovedWordsState) => void> = [];
let memoryState: RemovedWordsState = { words: [], isLoaded: false };

let isFetching = false;
let initialFetchDone = false;

function dispatch(partialState: Partial<RemovedWordsState>) {
  memoryState = { ...memoryState, ...partialState };
  listeners.forEach((listener) => {
    listener(memoryState);
  });
}

// --- Action Functions ---

async function fetchExcludedWords() {
  if (isFetching && initialFetchDone) return;
  isFetching = true;
  try {
    const response = await fetch('/api/excluded-words');
    if (!response.ok) {
      throw new Error('Failed to fetch excluded words');
    }
    const data: { word: string }[] = await response.json();
    dispatch({ words: data.map(item => item.word), isLoaded: true });
    initialFetchDone = true;
  } catch (error: any) {
    toast({
      variant: 'destructive',
      title: 'Error Loading Configuration',
      description: error.message,
    });
    dispatch({ isLoaded: true }); // Mark as loaded even on error
  } finally {
    isFetching = false;
  }
}

export async function addRemovedWord(word: string) {
  // Optimistic update
  const currentWords = memoryState.words;
  if (currentWords.includes(word)) return; // Already there
  dispatch({ words: [...currentWords, word] });

  try {
    const response = await fetch('/api/excluded-words', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to remove word');
    }
    
    toast({
        title: 'Word Removed',
        description: `'${word}' will now be excluded from analysis.`,
    });
    // Re-fetch for consistency, though optimistic update handles UI
    await fetchExcludedWords();
  } catch (error: any) {
    // Revert on failure
    dispatch({ words: currentWords });
    toast({
      variant: 'destructive',
      title: 'Error',
      description: error.message,
    });
  }
}

export async function restoreRemovedWord(word: string) {
  // Optimistic update
  const currentWords = memoryState.words;
  dispatch({ words: currentWords.filter(w => w !== word) });

  try {
    const response = await fetch(`/api/excluded-words?word=${encodeURIComponent(word)}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to restore word');
    }

    toast({
        title: 'Word Restored',
        description: `'${word}' will now be included in analysis.`,
    });
    await fetchExcludedWords();
  } catch (error: any) {
    // Revert on failure
    dispatch({ words: currentWords });
    toast({
      variant: 'destructive',
      title: 'Error',
      description: error.message,
    });
  }
}

// --- The React Hook ---

export function useRemovedWords() {
  const [state, setState] = useState<RemovedWordsState>(memoryState);

  useEffect(() => {
    if (!initialFetchDone) {
      fetchExcludedWords();
    }
    
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, []);

  return { removedWords: state.words, isLoaded: state.isLoaded };
}
