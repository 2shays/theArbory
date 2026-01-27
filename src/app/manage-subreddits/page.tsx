'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSubreddits } from '@/hooks/use-subreddits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ManageSubredditsPage() {
  const { subreddits, otherSources, addSubreddit, removeSubreddit, isLoaded } = useSubreddits();
  const [newSubreddit, setNewSubreddit] = useState('');
  const { toast } = useToast();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const subredditValue = newSubreddit.trim();
    
    const invalidPattern = /www|http|\.com/i;
    if (invalidPattern.test(subredditValue)) {
        toast({
            variant: 'destructive',
            title: 'Invalid Input',
            description: "Please enter the subreddit name only, not the full URL.",
        });
        return;
    }

    if (subredditValue) {
      addSubreddit(subredditValue);
      setNewSubreddit('');
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Prevent spaces and slashes
    const sanitizedValue = e.target.value.replace(/[\s/]/g, '');
    setNewSubreddit(sanitizedValue);
  };

  if (!isLoaded) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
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
          <CardDescription>Add or remove subreddits to include in your feed. Enter the name only (e.g., "technology").</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex gap-2 mb-6">
            <Input
              value={newSubreddit}
              onChange={handleInputChange}
              placeholder="e.g., technology"
            />
            <Button type="submit">Add</Button>
          </form>

          <h3 className="text-lg font-medium mb-4">Active Subreddits</h3>
          {subreddits.length > 0 ? (
            <ul className="space-y-2">
              {subreddits.map((sub) => (
                <li key={sub.id} className="flex items-center justify-between p-2 rounded-md border bg-card-foreground/5">
                  <span>r/{sub.name}</span>
                  <Button variant="ghost" size="icon" onClick={() => removeSubreddit(sub.id)}>
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove r/{sub.name}</span>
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
          <CardDescription>These RSS feeds are also included from your database.</CardDescription>
        </CardHeader>
        <CardContent>
           {otherSources.length > 0 ? (
            <ul className="space-y-2">
              {otherSources.map(source => (
                  <li key={source.id} className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>{source.name}</span></li>
              ))}
            </ul>
          ) : (
             <p className="text-center text-muted-foreground py-4">No other sources found.</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
