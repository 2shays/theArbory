'use client';

import { useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { ExternalLink } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

interface PostListProps {
  posts: Post[];
  highlightWord: string | null;
  highlightTopic: string | null;
}

export function PostList({ posts, highlightWord, highlightTopic }: PostListProps) {
  const sortedPosts = useMemo(() => {
    const highlightTerm = highlightWord || highlightTopic;
    if (!highlightTerm) {
      return posts;
    }

    const term = highlightTerm.toLowerCase();

    const highlightedPosts = posts.filter(post => 
        post.title.toLowerCase().includes(term) || 
        post.content.toLowerCase().includes(term)
    );
    const otherPosts = posts.filter(post => 
        !post.title.toLowerCase().includes(term) && 
        !post.content.toLowerCase().includes(term)
    );
    return [...highlightedPosts, ...otherPosts];
  }, [posts, highlightWord, highlightTopic]);
  
  if (!posts || posts.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No posts to display.
      </div>
    );
  }

  const highlightTerm = highlightWord || highlightTopic;

  return (
    <ScrollArea className="h-full">
        <div className="space-y-4 pr-4">
        {sortedPosts.map((post) => {
            const term = highlightTerm ? highlightTerm.toLowerCase() : null;
            const isDimmed = term && 
              !(post.title.toLowerCase().includes(term) || 
              post.content.toLowerCase().includes(term));

            return (
                <Card key={post.id} className={cn("transition-opacity", isDimmed && "opacity-40")}>
                  <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base whitespace-normal">{post.title}</CardTitle>
                      <CardDescription className="text-xs pt-1">
                          {formatDistanceToNow(new Date(post.updated), { addSuffix: true })}
                      </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 pb-2">
                      <p className="text-sm text-muted-foreground">
                          {post.content}
                      </p>
                  </CardContent>
                  <CardFooter className="p-4 pt-0 flex justify-between items-center">
                      <Button asChild variant="link" size="sm" className="p-0 h-auto text-xs">
                          <a href={post.link} target="_blank" rel="noopener noreferrer">
                              Read more <ExternalLink className="ml-1.5 h-3 w-3" />
                          </a>
                      </Button>
                      <div className="flex items-center gap-2">
                        {post.type === 'post' && <Badge className="border-transparent bg-foreground text-background hover:bg-foreground/80">Post</Badge>}
                        {post.type === 'comment' && <Badge variant="outline">Comment</Badge>}
                        {post.subreddit && (
                          <Badge variant="secondary">
                            {post.sourceType === 'reddit' ? `r/${post.subreddit}` : post.subreddit}
                          </Badge>
                        )}
                      </div>
                  </CardFooter>
                </Card>
            );
        })}
        </div>
    </ScrollArea>
  );
}
