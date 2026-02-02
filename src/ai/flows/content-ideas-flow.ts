'use server';
/**
 * @fileOverview A Genkit flow for generating content ideas based on Reddit discussions.
 *
 * - generateContentIdeas - A function that takes posts and returns content ideas.
 * - ContentIdea - The type definition for a single content idea.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { type Post, type ContentIdea, ContentIdeaSchema } from '@/lib/types';

// 1. Define Input and Output Schemas with Zod
const ContentIdeasInputSchema = z.string().describe('A compilation of text from Reddit posts and comments.');

const ContentIdeasOutputSchema = z.array(ContentIdeaSchema).describe('An array of 10 content ideas.');


// 2. Create the main exported function
export async function generateContentIdeas(posts: Post[]): Promise<ContentIdea[]> {
    if (!posts || posts.length === 0) {
        return [];
    }
    // Simple text concatenation
    const inputText = posts.map(p => `Title: ${p.title}\nContent: ${p.content}`).join('\n\n---\n\n');
    
    // Call the Genkit flow
    const ideas = await contentIdeasFlow(inputText);
    return ideas;
}

// 3. Define the Genkit Prompt
const contentIdeasPrompt = ai.definePrompt({
  name: 'contentIdeasPrompt',
  input: { schema: ContentIdeasInputSchema },
  output: { schema: ContentIdeasOutputSchema },
  prompt: `You are an expert B2B content strategist and writer for a sustainability consultancy, specializing in the Indian market. Your target audience is business leaders in India who are active on LinkedIn.

Your primary goal is to shift their perspective on sustainability. Currently, many view it purely as a mandatory compliance exercise. Your content should illuminate the tangible business benefits of adopting sustainable practices, such as cost savings, enhanced brand reputation, attracting talent, and opening new market opportunities.

Analyze the following collection of recent posts and comments from Reddit to identify emerging trends, concerns, and hot topics related to sustainability.

Based on this data, generate a list of 10 compelling LinkedIn post ideas that our company could use. For each idea, provide:
1. A catchy, professional LinkedIn-style headline.
2. A short, actionable description explaining why this topic is relevant to an Indian business audience and what specific angle the post should take to demonstrate business value.

Focus on ideas that will resonate with a business mindset: ROI, competitive advantage, risk management, and innovation. Frame the Reddit discussions through a lens that an Indian CEO, CFO, or Operations Head would find compelling.

Here is the text from the discussions:
{{{prompt}}}
`,
});

// 4. Define the Genkit Flow
const contentIdeasFlow = ai.defineFlow(
  {
    name: 'contentIdeasFlow',
    inputSchema: ContentIdeasInputSchema,
    outputSchema: ContentIdeasOutputSchema,
  },
  async (inputText) => {
    const { output } = await contentIdeasPrompt(inputText);
    // The prompt asks for 10, but we slice just in case the model returns more.
    return output?.slice(0, 10) || [];
  }
);
