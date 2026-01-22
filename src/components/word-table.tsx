'use client';

import { useState, useMemo } from 'react';
import type { WordCount } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, PlusCircle } from 'lucide-react';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

interface WordTableProps {
  data: WordCount[];
  removedWords: string[];
  onAddWord: (word: string) => void;
  onRemoveWord: (word: string) => void;
}

type SortKey = keyof WordCount;
type SortDirection = 'asc' | 'desc';

export function WordTable({ data, removedWords, onAddWord, onRemoveWord }: WordTableProps) {
  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'count',
    direction: 'desc',
  });
  const [showRemovedOnly, setShowRemovedOnly] = useState(false);

  const removedWordsSet = useMemo(() => new Set(removedWords), [removedWords]);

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
      return sortedData.filter(item => removedWordsSet.has(item.word));
    }
    if (filter) {
      return sortedData.filter((item) =>
        item.word.toLowerCase().includes(filter.toLowerCase())
      );
    }
    return sortedData;
  }, [sortedData, filter, removedWordsSet, showRemovedOnly]);


  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <Input
          placeholder="Filter words..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
          disabled={showRemovedOnly}
        />
        <div className="flex items-center space-x-2">
          <Switch
            id="show-removed"
            checked={showRemovedOnly}
            onCheckedChange={setShowRemovedOnly}
          />
          <Label htmlFor="show-removed">Show removed words only</Label>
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
                const isRemoved = removedWordsSet.has(item.word);
                return (
                  <TableRow key={item.word} data-state={isRemoved ? 'selected' : undefined} className={isRemoved ? "bg-muted/30" : ""}>
                    <TableCell className="font-medium">{item.word}</TableCell>
                    <TableCell>{item.count}</TableCell>
                    <TableCell className="text-right">
                      {isRemoved ? (
                        <Button variant="ghost" size="sm" onClick={() => onAddWord(item.word)} aria-label={`Restore ${item.word}`}>
                          <PlusCircle className="h-4 w-4" />
                        </Button>
                      ) : null}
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
