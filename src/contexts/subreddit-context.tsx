'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Subreddit } from '@/lib/types';

interface SubredditContextType {
  subreddits: Subreddit[];
  selectedSubreddits: Subreddit[];
  addSubreddit: (name: string) => void;
  removeSubreddit: (id: string) => void;
  toggleSubredditSelection: (id: string) => void;
}

const SubredditContext = createContext<SubredditContextType | undefined>(undefined);

const initialSubreddits: Subreddit[] = [
    { id: '1', name: 'sustainability' },
    { id: '2', name: 'environment' },
    { id: '3', name: 'zerowaste' },
];

export function SubredditProvider({ children }: { children: React.ReactNode }) {
  const [subreddits, setSubreddits] = useState<Subreddit[]>([]);
  const [selectedSubreddits, setSelectedSubreddits] = useState<Subreddit[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      try {
        const storedSubs = localStorage.getItem('subreddits');
        if (storedSubs) {
            setSubreddits(JSON.parse(storedSubs));
        } else {
            setSubreddits(initialSubreddits);
        }

        const storedSelected = localStorage.getItem('selectedSubreddits');
        if (storedSelected) {
            setSelectedSubreddits(JSON.parse(storedSelected));
        } else {
            setSelectedSubreddits(initialSubreddits);
        }
      } catch (error) {
        console.error("Failed to parse subreddits from localStorage", error);
        setSubreddits(initialSubreddits);
        setSelectedSubreddits(initialSubreddits);
      }
    }
  }, [isClient]);

  useEffect(() => {
    if (isClient && subreddits.length > 0) {
        localStorage.setItem('subreddits', JSON.stringify(subreddits));
    }
  }, [subreddits, isClient]);

  useEffect(() => {
    if (isClient && selectedSubreddits.length > 0) {
        localStorage.setItem('selectedSubreddits', JSON.stringify(selectedSubreddits));
    }
  }, [selectedSubreddits, isClient]);


  const addSubreddit = (name: string) => {
    const newSub: Subreddit = { id: Date.now().toString(), name: name.toLowerCase().trim() };
    if (!subreddits.find(s => s.name === newSub.name)) {
      const newSubreddits = [...subreddits, newSub];
      setSubreddits(newSubreddits);
      if (isClient) {
        localStorage.setItem('subreddits', JSON.stringify(newSubreddits));
      }
    }
  };

  const removeSubreddit = (id: string) => {
    const newSubreddits = subreddits.filter(s => s.id !== id);
    const newSelectedSubreddits = selectedSubreddits.filter(s => s.id !== id);
    setSubreddits(newSubreddits);
    setSelectedSubreddits(newSelectedSubreddits);
    if (isClient) {
      localStorage.setItem('subreddits', JSON.stringify(newSubreddits));
      localStorage.setItem('selectedSubreddits', JSON.stringify(newSelectedSubreddits));
    }
  };

  const toggleSubredditSelection = (id: string) => {
    const newSelectedSubreddits = selectedSubreddits.find(s => s.id === id)
      ? selectedSubreddits.filter(s => s.id !== id)
      : [...selectedSubreddits, subreddits.find(s => s.id === id)!];
    
    setSelectedSubreddits(newSelectedSubreddits.filter(Boolean)); // filter out potential nulls
    if (isClient) {
      localStorage.setItem('selectedSubreddits', JSON.stringify(newSelectedSubreddits.filter(Boolean)));
    }
  };

  const value = { 
    subreddits, 
    selectedSubreddits, 
    addSubreddit, 
    removeSubreddit, 
    toggleSubredditSelection 
  };

  return (
    <SubredditContext.Provider value={value}>
      {children}
    </SubredditContext.Provider>
  );
}

export function useSubreddit() {
  const context = useContext(SubredditContext);
  if (context === undefined) {
    throw new Error('useSubreddit must be used within a SubredditProvider');
  }
  return context;
}
