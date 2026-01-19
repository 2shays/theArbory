'use client';
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'reddit_trends_subreddits';
const DEFAULT_SUBREDDITS = ['sustainability', 'Sustainable'];

export function useSubreddits() {
  const [subreddits, setSubreddits] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let initialSubreddits: string[];
    try {
      const storedItems = window.localStorage.getItem(STORAGE_KEY);
      if (storedItems) {
        initialSubreddits = JSON.parse(storedItems);
      } else {
        initialSubreddits = DEFAULT_SUBREDDITS;
      }
    } catch (error) {
      console.error('Error reading from localStorage', error);
      initialSubreddits = DEFAULT_SUBREDDITS;
    }
    setSubreddits(initialSubreddits);
    setIsLoaded(true);
  }, []);

  const updateStorageAndState = (newSubreddits: string[]) => {
     try {
        setSubreddits(newSubreddits);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newSubreddits));
      } catch (error) {
        console.error('Error writing to localStorage', error);
      }
  };

  const addSubreddit = (subreddit: string) => {
    const trimmedSubreddit = subreddit.trim().replace(/^r\//i, '');
    if (trimmedSubreddit && !subreddits.find(s => s.toLowerCase() === trimmedSubreddit.toLowerCase())) {
      updateStorageAndState([...subreddits, trimmedSubreddit]);
    }
  };

  const removeSubreddit = (subredditToRemove: string) => {
    const newSubreddits = subreddits.filter(s => s.toLowerCase() !== subredditToRemove.toLowerCase());
    updateStorageAndState(newSubreddits);
  };

  return { subreddits, addSubreddit, removeSubreddit, isLoaded };
}
