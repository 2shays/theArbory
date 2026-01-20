'use client';

import { useState, useMemo } from 'react';
import type { ClassifiedWordCount } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import { Badge } from './ui/badge';

interface WordTableProps {
  data: ClassifiedWordCount[];
}

type SortKey = keyof ClassifiedWordCount;
type SortDirection = 'asc' | 'desc';

export function WordTable({ data }: WordTableProps) {
  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'count',
    direction: 'desc',
  });

  const sortedAndFilteredData = useMemo(() => {
    let tableData = [...data];

    if (filter) {
      tableData = tableData.filter((item) =>
        item.word.toLowerCase().includes(filter.toLowerCase())
      );
    }

    if (sortConfig.key) {
      tableData.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return tableData;
  }, [data, filter, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="w-full space-y-4">
      <Input
        placeholder="Filter words..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="max-w-sm"
      />
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" onClick={() => requestSort('word')}>
                  Word
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => requestSort('count')}>
                  Count
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => requestSort('classification')}>
                  Classification
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAndFilteredData.length > 0 ? (
              sortedAndFilteredData.map((item) => (
                <TableRow key={item.word}>
                  <TableCell className="font-medium">{item.word}</TableCell>
                  <TableCell>{item.count}</TableCell>
                  <TableCell>
                    <Badge variant={
                      item.classification === 'SEMANTIC' ? 'default' :
                      item.classification === 'HYBRID' ? 'secondary' :
                      'outline'
                    }
                    className="capitalize"
                    >
                      {item.classification.toLowerCase()}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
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
