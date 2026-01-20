'use client';
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'reddit_trends_removed_words';

export function useRemovedWords() {
  const [removedWords, setRemovedWords] = useState<string[]>([]);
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
    setRemovedWords(initialWords);
    setIsLoaded(true);
  }, []);

  const updateStorageAndState = (newWords: string[]) => {
     try {
        setRemovedWords(newWords);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newWords));
      } catch (error) {
        console.error('Error writing to localStorage', error);
      }
  };

  const addRemovedWord = (word: string) => {
    const trimmedWord = word.trim();
    if (trimmedWord && !removedWords.find(s => s.toLowerCase() === trimmedWord.toLowerCase())) {
      updateStorageAndState([...removedWords, trimmedWord]);
    }
  };

  const removeRemovedWord = (wordToRemove: string) => {
    const newWords = removedWords.filter(s => s.toLowerCase() !== wordToRemove.toLowerCase());
    updateStorageAndState(newWords);
  };

  return { removedWords, addRemovedWord, removeRemovedWord, isLoaded };
}
