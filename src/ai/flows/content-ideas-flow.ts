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
const ContentIdeasInputSchema = z.object({
    inputText: z.string().describe('A compilation of text from Reddit posts and comments.'),
    platform: z.string().describe('The target platform for the content ideas (e.g., LinkedIn, Blog/Article).')
});


const ContentIdeasOutputSchema = z.array(ContentIdeaSchema).describe('An array of 10 content ideas.');


// 2. Create the main exported function
export async function generateContentIdeas(posts: Pick<Post, 'title' | 'content'>[], platform: string): Promise<ContentIdea[]> {
    if (!posts || posts.length === 0) {
        return [];
    }
    // Simple text concatenation
    const inputText = posts.map(p => `Title: ${p.title}\nContent: ${p.content}`).join('\n\n---\n\n');
    
    // Call the Genkit flow
    const ideas = await contentIdeasFlow({ inputText, platform });
    return ideas;
}

// 3. Define the Genkit Prompt
const contentIdeasPrompt = ai.definePrompt({
  name: 'contentIdeasPrompt',
  input: { schema: ContentIdeasInputSchema },
  output: { schema: ContentIdeasOutputSchema },
  prompt: `You are an expert B2B content strategist and writer for a sustainability consultancy, specializing in the Indian market. Your target audience is business leaders in India.

Your primary goal is to shift their perspective on sustainability. Currently, many view it purely as a mandatory compliance exercise. Your content should illuminate the tangible business benefits of adopting sustainable practices, such as cost savings, enhanced brand reputation, attracting talent, and opening new market opportunities.

Analyze the following collection of recent posts and comments from Reddit to identify emerging trends, concerns, and hot topics related to sustainability.

Based on this data, generate a list of 10 compelling content ideas tailored for the '{{platform}}' platform.

Follow these specific instructions for the requested platform:

- If the platform is 'LinkedIn': For each idea, provide a catchy, professional headline and a short, actionable description explaining its relevance to an Indian business audience and the business value angle. Focus on ROI, competitive advantage, and innovation for a CEO/CFO audience.

- If the platform is 'Blog/Article': For each idea, provide a compelling, SEO-friendly headline and a description outlining the article's structure: introduction, key talking points, and a conclusion with a call-to-action. Focus on in-depth, data-driven arguments.

- If the platform is 'Instagram/Facebook': For each idea, provide a short, punchy title for a visual overlay and a caption description. The caption should be engaging, use emojis, end with a question, and suggest a visual concept (e.g., infographic, carousel).

- If the platform is 'Twitter': For each idea, provide the full text for a single tweet (under 280 characters). The title should be the first sentence. Include 3-4 relevant hashtags in the description. The tweet should be concise and impactful.

- If the platform is 'YouTube': For each idea, provide a catchy title for a short video (2-5 minutes) and a description of the video concept, including visuals, talking points, and a call-to-action. The tone should be authoritative but accessible.

Here is the text from the discussions:
{{{inputText}}}
`,
});

// 4. Define the Genkit Flow
const contentIdeasFlow = ai.defineFlow(
  {
    name: 'contentIdeasFlow',
    inputSchema: ContentIdeasInputSchema,
    outputSchema: ContentIdeasOutputSchema,
  },
  async (input) => {
    const { output } = await contentIdeasPrompt(input);
    // The prompt asks for 10, but we slice just in case the model returns more.
    return output?.slice(0, 10) || [];
  }
);
