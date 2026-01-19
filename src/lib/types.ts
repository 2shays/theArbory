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
  type: 'post' | 'comment';
};

export type Subreddit = {
    id: string;
    name: string;
}

export type TopicAnalysisData = {
  topic: string;
  percentageOfComments: number;
  uniqueCommenters: number;
  avgCommentDepth: number; // Will be 0 due to data source limitations
};
