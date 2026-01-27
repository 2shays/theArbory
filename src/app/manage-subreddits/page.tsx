'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSubreddits } from '@/hooks/use-subreddits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ArrowLeft, Loader2 } from 'lucide-react';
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
  const { subreddits, otherSources, addSubreddit, removeSubreddit, isLoaded } = useSubreddits();
  const { toast } = useToast();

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
          <CardTitle>Manage Subreddits</CardTitle>
          <CardDescription>Add or remove subreddits to include in your feed. Enter the name only (e.g., "technology").</CardDescription>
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
                        <Input placeholder="e.g., technology" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              <Button type="submit">Add</Button>
            </form>
          </Form>

          <h3 className="text-lg font-medium mb-4">Active Subreddits</h3>
          {subreddits.length > 0 ? (
            <ul className="space-y-2">
              {subreddits.map((sub) => {
                const displayName = sub.name.replace(/^[rR]\//i, '').replace(/\/+$/, '');
                return (
                  <li key={sub.id} className="flex items-center justify-between p-2 rounded-md border bg-card-foreground/5">
                    <span>r/{displayName}</span>
                    <Button variant="ghost" size="icon" onClick={() => removeSubreddit(sub.id)}>
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove r/{displayName}</span>
                    </Button>
                  </li>
                );
              })}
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
