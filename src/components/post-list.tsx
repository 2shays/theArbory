'use client';

import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { ExternalLink } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface PostListProps {
  posts: Post[];
  highlightWord: string | null;
}

export function PostList({ posts, highlightWord }: PostListProps) {
  if (!posts || posts.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-muted-foreground">
        No posts to display.
      </div>
    );
  }

  return (
    <ScrollArea className="h-[43rem]">
        <div className="space-y-4 pr-6">
        {posts.map((post) => {
            const isHighlighted = highlightWord && 
              (post.title.toLowerCase().includes(highlightWord.toLowerCase()) || 
              post.content.toLowerCase().includes(highlightWord.toLowerCase()));

            return (
                <Card key={post.id} data-highlighted={isHighlighted} className="transition-all data-[highlighted=true]:ring-2 data-[highlighted=true]:ring-accent">
                  <CardHeader className="pb-2">
                      <CardTitle className="text-base leading-snug">{post.title}</CardTitle>
                      <CardDescription className="text-xs pt-1">
                          {formatDistanceToNow(new Date(post.updated), { addSuffix: true })}
                      </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.content}
                      </p>
                  </CardContent>
                  <CardFooter>
                      <Button asChild variant="link" size="sm" className="p-0 h-auto text-xs">
                          <a href={post.link} target="_blank" rel="noopener noreferrer">
                              Read more <ExternalLink className="ml-1.5 h-3 w-3" />
                          </a>
                      </Button>
                  </CardFooter>
                </Card>
            );
        })}
        </div>
    </ScrollArea>
  );
}
