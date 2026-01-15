export type WordCount = {
  word: string;
  count: number;
};

export type Post = {
  id: string;
  title: string;
  link: string;
  author: string;
  updated: string;
  content: string;
  subreddit?: string;
};

export type Subreddit = {
    id: string;
    name: string;
}
