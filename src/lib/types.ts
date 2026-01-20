export type WordCount = {
  word: string;
  count: number;
};

export type WordClassificationType = 'STRUCTURAL' | 'SEMANTIC' | 'HYBRID';

export type ClassifiedWordCount = WordCount & {
  classification: WordClassificationType;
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
  sourceType: 'reddit' | 'external';
};

export type Subreddit = {
    id: string;
    name: string;
}

export type TopicAnalysisData = {
  topic: string;
  percentageOfComments: number;
  mentions: number;
};
