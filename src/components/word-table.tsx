'use client';

import { useState, useMemo, useEffect } from 'react';
import type { WordCount } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, PlusCircle, Trash2, RotateCcw } from 'lucide-react';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

interface WordTableProps {
  data: WordCount[];
  initialRemovedWords: string[];
  onUpdate: (newWords: string[]) => void;
}

type SortKey = keyof WordCount;
type SortDirection = 'asc' | 'desc';

export function WordTable({ data, initialRemovedWords, onUpdate }: WordTableProps) {
  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'count',
    direction: 'desc',
  });
  const [showRemovedOnly, setShowRemovedOnly] = useState(false);
  const [stagedWords, setStagedWords] = useState(() => new Set(initialRemovedWords));

  const hasPendingChanges = useMemo(() => {
    if (stagedWords.size !== initialRemovedWords.length) return true;
    for (const word of initialRemovedWords) {
      if (!stagedWords.has(word)) return true;
    }
    return false;
  }, [stagedWords, initialRemovedWords]);

  // Keep staged words in sync if the initial prop changes, but only if there are no pending changes.
  // This prevents losing the user's current staging work if a parent component causes a re-render.
  useEffect(() => {
    if (!hasPendingChanges) {
      setStagedWords(new Set(initialRemovedWords));
    }
  }, [initialRemovedWords, hasPendingChanges]);

  const sortedData = useMemo(() => {
    const dataToSort = [...data];
    if (sortConfig.key) {
      dataToSort.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return dataToSort;
  }, [data, sortConfig]);

  const sortedAndFilteredData = useMemo(() => {
    if (showRemovedOnly) {
      return sortedData.filter(item => stagedWords.has(item.word));
    }
    if (filter) {
      return sortedData.filter((item) =>
        item.word.toLowerCase().includes(filter.toLowerCase())
      );
    }
    return sortedData;
  }, [sortedData, filter, stagedWords, showRemovedOnly]);


  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleToggleWord = (word: string) => {
    setStagedWords(prev => {
        const newSet = new Set(prev);
        if (newSet.has(word)) {
            newSet.delete(word);
        } else {
            newSet.add(word);
        }
        return newSet;
    });
  };

  const handleApplyChanges = () => {
    onUpdate(Array.from(stagedWords));
  };
  
  const handleDiscardChanges = () => {
    setStagedWords(new Set(initialRemovedWords));
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <Input
          placeholder="Filter words..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
          disabled={showRemovedOnly}
        />
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="show-removed"
              checked={showRemovedOnly}
              onCheckedChange={setShowRemovedOnly}
            />
            <Label htmlFor="show-removed">Show removed words only</Label>
          </div>
          {hasPendingChanges && (
            <div className="flex items-center gap-2">
                <Button onClick={handleApplyChanges}>Apply Changes</Button>
                <Button variant="ghost" onClick={handleDiscardChanges}>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Discard
                </Button>
            </div>
          )}
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">
                <Button variant="ghost" onClick={() => requestSort('word')}>
                  Word
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="w-[30%]">
                <Button variant="ghost" onClick={() => requestSort('count')}>
                  Count
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="w-[30%] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAndFilteredData.length > 0 ? (
              sortedAndFilteredData.map((item) => {
                const isStagedForRemoval = stagedWords.has(item.word);
                return (
                  <TableRow key={item.word} data-state={isStagedForRemoval ? 'selected' : undefined} className={isStagedForRemoval ? "bg-muted/30" : ""}>
                    <TableCell className="font-medium">{item.word}</TableCell>
                    <TableCell>{item.count}</TableCell>
                    <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleToggleWord(item.word)}>
                            {isStagedForRemoval ? <PlusCircle className="mr-2 h-4 w-4" /> : <Trash2 className="mr-2 h-4 w-4" />}
                            {isStagedForRemoval ? "Restore" : "Remove"}
                        </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
