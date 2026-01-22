'use client';
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'reddit_trends_removed_words';

export function useRemovedWords() {
  const [removedWords, setRemovedWordsState] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let initialWords: string[];
    try {
      const storedItems = window.localStorage.getItem(STORAGE_KEY);
      if (storedItems) {
        initialWords = JSON.parse(storedItems);
      } else {
        initialWords = [];
      }
    } catch (error) {
      console.error('Error reading from localStorage', error);
      initialWords = [];
    }
    setRemovedWordsState(initialWords);
    setIsLoaded(true);
  }, []);

  const setRemovedWords = (newWords: string[]) => {
     try {
        const uniqueWords = [...new Set(newWords)]; // Ensure no duplicates
        setRemovedWordsState(uniqueWords);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueWords));
      } catch (error) {
        console.error('Error writing to localStorage', error);
      }
  };

  return { removedWords, setRemovedWords, isLoaded };
}
