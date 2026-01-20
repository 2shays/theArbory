'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSubreddits } from '@/hooks/use-subreddits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ArrowLeft } from 'lucide-react';

export default function ManageSubredditsPage() {
  const { subreddits, addSubreddit, removeSubreddit, isLoaded } = useSubreddits();
  const [newSubreddit, setNewSubreddit] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubreddit) {
      addSubreddit(newSubreddit);
      setNewSubreddit('');
    }
  };
  
  if (!isLoaded) {
    return null; // Or a loading spinner
  }

  return (
    <main className="container mx-auto max-w-2xl p-4 md:p-8">
        <div className="mb-8 flex flex-col sm:flex-row gap-2">
            <Link href="/" passHref>
                <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Button>
            </Link>
        </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Subreddits</CardTitle>
          <CardDescription>Add or remove subreddits to include in your feed.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex gap-2 mb-6">
            <Input
              value={newSubreddit}
              onChange={(e) => setNewSubreddit(e.target.value)}
              placeholder="e.g., technology"
            />
            <Button type="submit">Add</Button>
          </form>

          <h3 className="text-lg font-medium mb-4">Active Subreddits</h3>
          {subreddits.length > 0 ? (
            <ul className="space-y-2">
              {subreddits.map((sub) => (
                <li key={sub} className="flex items-center justify-between p-2 rounded-md border bg-card-foreground/5">
                  <span>r/{sub}</span>
                  <Button variant="ghost" size="icon" onClick={() => removeSubreddit(sub)}>
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove r/{sub}</span>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-muted-foreground py-4">No subreddits added yet.</p>
          )}
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Other News Sources</CardTitle>
          <CardDescription>These RSS feeds are also included in the analysis and are hardcoded.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>UNEP News & Stories</span></li>
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>Grist</span></li>
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>Inside Climate News</span></li>
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>The Guardian</span></li>
          </ul>
        </CardContent>
      </Card>
    </main>
  );
}
