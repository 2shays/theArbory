// This file contains the data analysis logic (word frequency, sentiment, and topic analysis)
// intended to be moved to and run on a server-side environment for better performance.

// You will need to install the 'sentiment' package on your server:
// npm install sentiment

import Sentiment from 'sentiment';

// --- TYPE DEFINITIONS (copied from src/lib/types.ts) ---

export type WordCount = {
  word: string;
  count: number;
  sentiment?: number;
};

export type Post = {
  id: string;
  title: string;
  link: string;
  updated: string;
  content: string;
  subreddit?: string;
  type: 'post' | 'comment';
  sourceType?: 'reddit' | 'external';
};

export type TopicAnalysisData = {
  topic: string;
  mentions: number;
  uniqueMentions: number;
  sentiment?: number;
};


// --- ANALYSIS LOGIC (copied from src/lib/data.ts) ---

// A more comprehensive list of common English stop words.
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot',
  'com', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each',
  'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d',
  'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d',
  'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'just', 'let\'s', 'me', 'more',
  'most', 'much', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought',
  'our', 'ours', 'ourselves', 'out', 'over', 'own', 'r', 'rather', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s',
  'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them',
  'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this',
  'those', 'through', 'time', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re',
  'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who',
  'who\'s', 'whom', 'why', 'why\'s', 'will', 'with', 'won\'t', 'would', 'wouldn\'t', 'www', 'you', 'you\'d', 'you\'ll',
  'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'https', 'http', 'reddit', 'comments', 'post', 'posts',
  'deleted', 'removed', 'link', 'submitted', 'amp', 'preview', 'redd', 'want'
]);


function decodeHtmlEntities(text: string): string {
    if (!text) return '';
    // A more comprehensive list of HTML entities.
    const entities: [RegExp, string][] = [
        [/&lt;/g, '<'],
        [/&gt;/g, '>'],
        [/&amp;/g, '&'],
        [/&quot;/g, '"'],
        [/&#39;/g, "'"],
        [/&#x2F;/g, '/'],
        [/&#x27;/g, "'"],
        [/&#32;/g, ' '],
    ];

    for (const [entity, char] of entities) {
        text = text.replace(entity, char);
    }
    return text;
}

function stripHtml(text: string): string {
    if (!text) return '';
    return text.replace(/<[^>]*>/g, '');
}

function cleanText(text: string): string {
    if (!text) return '';
    let cleanedText = decodeHtmlEntities(text);
    cleanedText = stripHtml(cleanedText);

    // Remove URLs which can contain junk words like 'preview', 'redd', 'format', etc.
    cleanedText = cleanedText.replace(/https?:\/\/[^\s]+/g, '');

    // Clean out reddit-specific boilerplate from the text before counting words.
    cleanedText = cleanedText.replace(/submitted by\s+(\/u\/)?[\w-]+/gi, '');
    cleanedText = cleanedText.replace(/https?:\/\/www\.reddit\.com\/user\/[\w-]+/gi, '');
    cleanedText = cleanedText.replace(/\[link\]/g, '').replace(/\[comments\]/g, '');
    
    return cleanedText;
}


export async function getWordFrequency(posts: Post[], removedWords: string[] = []): Promise<WordCount[]> {
    try {
        const sentiment = new Sentiment();
        const allStopWords = new Set([...STOP_WORDS, ...removedWords.map(w => w.toLowerCase())]);
        const wordCounts: Record<string, number> = {};
        const wordSentiments = new Map<string, number[]>(); // Stores sentiment scores for each word

        posts.forEach(post => {
            const textContent = `${post.title} ${post.content}`;
            const cleanedText = cleanText(textContent);
            
            // Analyze sentiment of the entire post/comment content
            const sentimentResult = sentiment.analyze(cleanedText);
            const score = sentimentResult.comparative; // Use comparative score for normalization

            const words = cleanedText
                .toLowerCase()
                .replace(/[^\w\s']/g, ' ') 
                .split(/\s+/) 
                .filter(word => word.length > 2 && !allStopWords.has(word) && isNaN(parseInt(word)));
            
            // Count word frequency
            words.forEach(word => {
                wordCounts[word] = (wordCounts[word] || 0) + 1;
            });

            // Associate sentiment score with each unique word in the document
            const uniqueWordsInDoc = new Set(words);
            uniqueWordsInDoc.forEach(word => {
                if (!wordSentiments.has(word)) {
                    wordSentiments.set(word, []);
                }
                wordSentiments.get(word)!.push(score);
            });
        });

        const sortedWordCounts: WordCount[] = Object.entries(wordCounts)
            .map(([word, count]) => {
                const scores = wordSentiments.get(word) || [];
                const avgSentiment = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
                return { word, count, sentiment: avgSentiment };
            })
            .sort((a, b) => b.count - a.count);

        return sortedWordCounts;

    } catch (error) {
        console.error("Error processing posts for word frequency:", error);
        return [];
    }
}


function generateNgrams(text: string, n: number, customStopWords: Set<string>): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !customStopWords.has(word) && isNaN(parseInt(word)));

  const ngrams: string[] = [];
  for (let i = 0; i <= words.length - n; i++) {
    const ngram = words.slice(i, i + n).join(' ');
    // a quick filter to avoid n-grams made of just single letters after split
    if (ngram.length > (n * 2 - 1)) {
        ngrams.push(ngram);
    }
  }
  return ngrams;
}

export async function getTopicAnalysis(posts: Post[], removedWords: string[] = []): Promise<TopicAnalysisData[]> {
    console.log(`[Topic Analysis] Found ${posts.length} documents (posts & comments) to analyze.`);
    if (posts.length === 0) {
        return [];
    }

    const sentiment = new Sentiment();
    const allStopWords = new Set([...STOP_WORDS, ...removedWords.map(w => w.toLowerCase())]);
    
    const topicToDocumentIds = new Map<string, Set<string>>();
    const topicToMentionCount = new Map<string, number>();
    const topicSentiments = new Map<string, number[]>();

    posts.forEach(doc => {
        if (!doc.id) return;
        
        const textToAnalyze = `${doc.title} ${doc.content}`;
        const text = cleanText(textToAnalyze);
        
        const sentimentResult = sentiment.analyze(text);
        const score = sentimentResult.comparative;

        const ngrams = [...generateNgrams(text, 2, allStopWords), ...generateNgrams(text, 3, allStopWords)];
        
        const uniqueNgramsInDoc = new Set(ngrams);
        uniqueNgramsInDoc.forEach(ngram => {
            if (!topicToDocumentIds.has(ngram)) {
                topicToDocumentIds.set(ngram, new Set());
            }
            topicToDocumentIds.get(ngram)!.add(doc.id);

            if (!topicSentiments.has(ngram)) {
                topicSentiments.set(ngram, []);
            }
            topicSentiments.get(ngram)!.push(score);
        });

        ngrams.forEach(ngram => {
            topicToMentionCount.set(ngram, (topicToMentionCount.get(ngram) || 0) + 1);
        });
    });

    const topics = Array.from(topicToMentionCount.entries());
    
    // Filter out topics that contain a stop word. This is a safety net.
    const filteredTopics = topics.filter(([topic]) => {
        const wordsInTopic = topic.split(' ');
        return !wordsInTopic.some(word => allStopWords.has(word));
    });

    const significantTopics = filteredTopics.filter(([, mentions]) => mentions > 1);

    const sortedTopics = significantTopics.sort(([, mentionsA], [, mentionsB]) => mentionsB - mentionsA);
    const topTopics = sortedTopics.slice(0, 20);

    const analysis: TopicAnalysisData[] = topTopics.map(([topic, mentions]) => {
        const scores = topicSentiments.get(topic) || [];
        const avgSentiment = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        
        return {
            topic,
            mentions,
            uniqueMentions: topicToDocumentIds.get(topic)?.size || 0,
            sentiment: avgSentiment,
        };
    });
    
    return analysis;
}
