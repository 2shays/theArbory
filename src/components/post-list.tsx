'use client';

import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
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
            <CardHeader>
                <CardTitle className="text-base">{post.title}</CardTitle>
                <CardDescription className="text-xs">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                            <AvatarFallback>{post.author.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span>{post.author}</span>
                        <span>&middot;</span>
                        <span>
                        {formatDistanceToNow(new Date(post.updated), { addSuffix: true })}
                        </span>
                    </div>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3">{post.content}</p>
            </CardContent>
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
