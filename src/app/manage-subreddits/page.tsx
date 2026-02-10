'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSubreddits } from '@/hooks/use-subreddits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ArrowLeft, Loader2, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';

const SubredditFormSchema = z.object({
    subreddit: z.string()
        .trim()
        .min(1, { message: "Subreddit name cannot be empty." })
        .regex(/^[a-zA-Z0-9_]+$/, { message: "Name can only contain letters, numbers, and underscores." })
        .refine(s => !s.includes('.') && !s.includes('/') && !s.includes(':'), { message: "Invalid characters. Please enter the name only."})
        .refine(s => !s.toLowerCase().includes('http'), { message: "Please enter the name only, not a URL."})
        .refine(s => !s.toLowerCase().includes('www'), { message: "Please enter the name only, not a URL."}),
});

type SubredditFormValues = z.infer<typeof SubredditFormSchema>;

export default function ManageSubredditsPage() {
  const { subreddits, otherSources, addSubreddit, removeSubreddit, isLoaded, addDefaultSources } = useSubreddits();
  const { toast } = useToast();

  const allSources = [...subreddits, ...otherSources].sort((a,b) => a.name.localeCompare(b.name));

  const form = useForm<SubredditFormValues>({
    resolver: zodResolver(SubredditFormSchema),
    defaultValues: {
      subreddit: '',
    },
  });

  function onSubmit(data: SubredditFormValues) {
    addSubreddit(data.subreddit);
    form.reset();
  }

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
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <CardTitle>Manage Sources</CardTitle>
                  <CardDescription>Add or remove subreddits to include in your feed.</CardDescription>
                </div>
                <Button variant="outline" onClick={addDefaultSources}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Default Sources
                </Button>
            </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2 mb-6">
                <FormField
                  control={form.control}
                  name="subreddit"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel className="sr-only">Subreddit Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Add subreddit, e.g., technology" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              <Button type="submit">Add Subreddit</Button>
            </form>
          </Form>

          <h3 className="text-lg font-medium mb-4">Active Sources</h3>
          {allSources.length > 0 ? (
            <ul className="space-y-2">
              {allSources.map((source) => {
                const displayName = source.type === 'reddit' ? `r/${source.name}` : source.name;
                return (
                  <li key={source.id} className="flex items-center justify-between p-2 rounded-md border bg-card-foreground/5">
                    <div className="flex items-center gap-4">
                      <span>{displayName}</span>
                      <Badge variant={source.type === 'reddit' ? 'secondary' : 'outline'}>
                        {source.type}
                      </Badge>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeSubreddit(source.id)}>
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove {displayName}</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                <p className="mb-2">No sources added yet.</p>
                <p className="text-sm">Click "Add Default Sources" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
