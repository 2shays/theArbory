'use server';
/**
 * @fileOverview A Genkit flow for classifying words into roles.
 *
 * - classifyWords - A function that takes an array of words and classifies them.
 * - WordClassification - The type definition for the classification output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ClassifyWordsInputSchema = z.array(z.string());

export const WordClassificationSchema = z.object({
  word: z.string(),
  classification: z.enum(['STRUCTURAL', 'SEMANTIC', 'HYBRID']),
});
export type WordClassification = z.infer<typeof WordClassificationSchema>;

const ClassifyWordsOutputSchema = z.array(WordClassificationSchema);

const PromptOutputSchema = z.object({
  classifications: ClassifyWordsOutputSchema,
});

export async function classifyWords(
  words: z.infer<typeof ClassifyWordsInputSchema>
): Promise<z.infer<typeof ClassifyWordsOutputSchema>> {
  if (words.length === 0) {
    return [];
  }
  return await classifyWordsFlow(words);
}

const classificationPrompt = ai.definePrompt({
  name: 'classifyWordsPrompt',
  input: { schema: ClassifyWordsInputSchema },
  output: { schema: PromptOutputSchema },
  prompt: `You are an expert linguist specializing in Natural Language Processing and text classification. Your task is to classify a list of words into one of three categories: STRUCTURAL, SEMANTIC, or HYBRID.

Here are the definitions and heuristics for each category:

### A. Structural Words (High-Confidence)
These words provide grammatical structure but little semantic meaning on their own.
- **Characteristics**: Very high frequency, appear across many different topics, and rarely co-occur strongly with a single specific semantic cluster. They are often function words.
- **Examples**: 'right', 'now', 'just', 'think', 'like', 'really', 'kind', 'stuff', 'one', 'get', 'see', 'make', 'use', 'time', 'people'.

### B. Semantic Words (High-Confidence)
These words are the core nouns and concepts of a domain. They carry specific, concrete meaning.
- **Characteristics**: Often nouns, appear in tight co-occurrence clusters (e.g., 'carbon' often appears with 'emissions', 'tax', 'offset'), and are highly relevant to a specific domain. The domain for this data is sustainability, environment, and climate.
- **Examples**: 'carbon', 'solar', 'offsets', 'emissions', 'plastic', 'water', 'energy', 'climate', 'sustainable', 'recycling', 'government', 'policy', 'company', 'market'.

### C. Hybrid Words (Default Bucket)
These words carry meaning but are highly context-dependent. They are not as specific as semantic words but are more meaningful than structural words.
- **Characteristics**: Can be verbs, adjectives, or abstract nouns. Their meaning is flexible.
- **Examples**: 'cost', 'need', 'impact', 'reduce', 'improve', 'good', 'bad', 'change', 'new', 'issue', 'problem', 'solution', 'important'.
- **Rule**: If a word doesn't clearly fit into STRUCTURAL or SEMANTIC, classify it as HYBRID. This is the default bucket.

You will be given a JSON array of words. Classify each word according to the rules above. Your output MUST be a JSON object containing an array of objects, where each object has a "word" and its "classification".

Example Input: ["climate", "change", "like", "really", "good", "emissions"]
Example Output:
{
  "classifications": [
    { "word": "climate", "classification": "SEMANTIC" },
    { "word": "change", "classification": "HYBRID" },
    { "word": "like", "classification": "STRUCTURAL" },
    { "word": "really", "classification": "STRUCTURAL" },
    { "word": "good", "classification": "HYBRID" },
    { "word": "emissions", "classification": "SEMANTIC" }
  ]
}

Now, classify the following words:
{{{jsonStringify input}}}
`,
});

const classifyWordsFlow = ai.defineFlow(
  {
    name: 'classifyWordsFlow',
    inputSchema: ClassifyWordsInputSchema,
    outputSchema: ClassifyWordsOutputSchema,
  },
  async (words) => {
    const { output } = await classificationPrompt(words);
    return output?.classifications ?? [];
  }
);
