'use client';

import { useState } from 'react';
import { useSubreddit } from '@/contexts/subreddit-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2 } from 'lucide-react';

export default function SubredditsPage() {
    const { subreddits, selectedSubreddits, addSubreddit, removeSubreddit, toggleSubredditSelection } = useSubreddit();
    const [newSubName, setNewSubName] = useState('');

    const handleAddSubreddit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newSubName.trim()) {
            addSubreddit(newSubName.trim());
            setNewSubName('');
        }
    };

    return (
        <main className="container mx-auto p-4 md:p-8">
            <div className="flex flex-col gap-8">
                <header className="flex flex-col gap-2">
                    <h1 className="text-4xl font-bold tracking-tight">Manage Subreddits</h1>
                    <p className="text-lg text-muted-foreground">
                        Add, remove, and select the subreddits to display on your dashboard.
                    </p>
                </header>

                <Card>
                    <CardHeader>
                        <CardTitle>Add New Subreddit</CardTitle>
                        <CardDescription>Enter the name of the subreddit you want to track (e.g., "futurology").</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddSubreddit} className="flex items-end gap-4">
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                <Label htmlFor="subreddit-name">Subreddit Name</Label>
                                <Input
                                    id="subreddit-name"
                                    type="text"
                                    value={newSubName}
                                    onChange={(e) => setNewSubName(e.target.value)}
                                    placeholder="futurology"
                                />
                            </div>
                            <Button type="submit">Add Subreddit</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Your Subreddits</CardTitle>
                        <CardDescription>Select the subreddits you want to see on the dashboard.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {subreddits.length > 0 ? subreddits.map(sub => {
                                const isSelected = !!selectedSubreddits.find(s => s.id === sub.id);
                                return (
                                    <div key={sub.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                                        <div className="flex items-center space-x-3">
                                            <Checkbox
                                                id={`sub-${sub.id}`}
                                                checked={isSelected}
                                                onCheckedChange={() => toggleSubredditSelection(sub.id)}
                                            />
                                            <label
                                                htmlFor={`sub-${sub.id}`}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                r/{sub.name}
                                            </label>
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={() => removeSubreddit(sub.id)}>
                                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                                            <span className="sr-only">Remove r/{sub.name}</span>
                                        </Button>
                                    </div>
                                );
                            }) : (
                                <p className="text-muted-foreground text-center p-4">You haven't added any subreddits yet.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
