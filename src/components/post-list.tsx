'use client';

import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/lib/types';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { ExternalLink } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface PostListProps {
  posts: Post[];
}

export function PostList({ posts }: PostListProps) {
  if (!posts || posts.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-muted-foreground">
        No posts to display.
      </div>
    );
  }

  return (
    <ScrollArea className="h-[520px] pr-4">
        <div className="space-y-4">
        {posts.map((post) => (
            <Card key={post.id}>
            <CardHeader className="pb-4">
                <CardTitle className="text-base">{post.title}</CardTitle>
                <CardDescription className="text-xs">
                    {formatDistanceToNow(new Date(post.updated), { addSuffix: true })}
                </CardDescription>
            </CardHeader>
            <CardFooter>
                <Button asChild variant="link" size="sm" className="p-0 h-auto">
                    <a href={post.link} target="_blank" rel="noopener noreferrer">
                        Read more <ExternalLink className="ml-2 h-3 w-3" />
                    </a>
                </Button>
            </CardFooter>
            </Card>
        ))}
        </div>
    </ScrollArea>
  );
}
