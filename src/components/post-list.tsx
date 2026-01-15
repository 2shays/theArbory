'use client';

import { useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { ExternalLink } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { cn } from '@/lib/utils';

interface PostListProps {
  posts: Post[];
  highlightWord: string | null;
}

export function PostList({ posts, highlightWord }: PostListProps) {
  const sortedPosts = useMemo(() => {
    if (!highlightWord) {
      return posts;
    }
    const highlightedPosts = posts.filter(post => 
        post.title.toLowerCase().includes(highlightWord.toLowerCase()) || 
        post.content.toLowerCase().includes(highlightWord.toLowerCase())
    );
    const otherPosts = posts.filter(post => 
        !post.title.toLowerCase().includes(highlightWord.toLowerCase()) && 
        !post.content.toLowerCase().includes(highlightWord.toLowerCase())
    );
    return [...highlightedPosts, ...otherPosts];
  }, [posts, highlightWord]);
  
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
        {sortedPosts.map((post) => {
            const isDimmed = highlightWord && 
              !(post.title.toLowerCase().includes(highlightWord.toLowerCase()) || 
              post.content.toLowerCase().includes(highlightWord.toLowerCase()));

            return (
                <Card key={post.id} className={cn("transition-opacity", isDimmed && "opacity-40")}>
                  <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base leading-snug whitespace-normal">{post.title}</CardTitle>
                      <CardDescription className="text-xs pt-1">
                          {formatDistanceToNow(new Date(post.updated), { addSuffix: true })}
                      </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 pb-2">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.content}
                      </p>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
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
