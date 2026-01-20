'use server';
/**
 * @fileOverview A Genkit flow for classifying words into roles.
 *
 * - classifyWords - A function that takes an array of words and classifies them.
 * - WordClassification - The type definition for the classification output.
 */

import { z } from 'zod';

const ClassifyWordsInputSchema = z.array(z.string());

export const WordClassificationSchema = z.object({
  word: z.string(),
  classification: z.enum(['STRUCTURAL', 'SEMANTIC', 'HYBRID']),
});
export type WordClassification = z.infer<typeof WordClassificationSchema>;

const ClassifyWordsOutputSchema = z.array(WordClassificationSchema);


export async function classifyWords(
  words: z.infer<typeof ClassifyWordsInputSchema>
): Promise<z.infer<typeof ClassifyWordsOutputSchema>> {
  // This feature has been temporarily disabled.
  return [];
}
