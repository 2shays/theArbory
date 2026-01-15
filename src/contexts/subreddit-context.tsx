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

  useEffect(() => {
    const storedSubs = localStorage.getItem('subreddits');
    const storedSelected = localStorage.getItem('selectedSubreddits');
    
    if (storedSubs) {
        setSubreddits(JSON.parse(storedSubs));
    } else {
        setSubreddits(initialSubreddits);
    }

    if (storedSelected) {
        setSelectedSubreddits(JSON.parse(storedSelected));
    } else {
        setSelectedSubreddits(initialSubreddits);
    }
  }, []);

  useEffect(() => {
    if (subreddits.length > 0) {
        localStorage.setItem('subreddits', JSON.stringify(subreddits));
    }
  }, [subreddits]);

  useEffect(() => {
    if (selectedSubreddits.length > 0) {
        localStorage.setItem('selectedSubreddits', JSON.stringify(selectedSubreddits));
    }
  }, [selectedSubreddits]);


  const addSubreddit = (name: string) => {
    const newSub: Subreddit = { id: Date.now().toString(), name: name.toLowerCase().trim() };
    if (!subreddits.find(s => s.name === newSub.name)) {
      setSubreddits(prev => [...prev, newSub]);
    }
  };

  const removeSubreddit = (id: string) => {
    setSubreddits(prev => prev.filter(s => s.id !== id));
    setSelectedSubreddits(prev => prev.filter(s => s.id !== id));
  };

  const toggleSubredditSelection = (id: string) => {
    setSelectedSubreddits(prev => {
      const isSelected = prev.find(s => s.id === id);
      if (isSelected) {
        return prev.filter(s => s.id !== id);
      } else {
        const subToAdd = subreddits.find(s => s.id === id);
        return subToAdd ? [...prev, subToAdd] : prev;
      }
    });
  };

  return (
    <SubredditContext.Provider value={{ subreddits, selectedSubreddits, addSubreddit, removeSubreddit, toggleSubredditSelection }}>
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
