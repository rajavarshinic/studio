'use server';
/**
 * @fileOverview Provides trend analysis suggestions based on common FD patterns and user inputs.
 *
 * - provideTrendAnalysisSuggestions - A function that provides trend analysis suggestions.
 * - TrendAnalysisSuggestionsInput - The input type for the provideTrendAnalysisSuggestions function.
 * - TrendAnalysisSuggestionsOutput - The return type for the provideTrendAnalysisSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TrendAnalysisSuggestionsInputSchema = z.object({
  fdAmount: z.number().describe('The fixed deposit amount.'),
  interestRate: z.number().describe('The interest rate of the fixed deposit.'),
  period: z.number().describe('The period of the fixed deposit in years.'),
  compoundingFrequency: z
    .string()
    .describe('The compounding frequency of the fixed deposit (e.g., quarterly, annually).'),
});
export type TrendAnalysisSuggestionsInput = z.infer<
  typeof TrendAnalysisSuggestionsInputSchema
>;

const TrendAnalysisSuggestionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'Trend analysis suggestions based on common FD patterns, along with a disclaimer.'
    ),
});
export type TrendAnalysisSuggestionsOutput = z.infer<
  typeof TrendAnalysisSuggestionsOutputSchema
>;

export async function provideTrendAnalysisSuggestions(
  input: TrendAnalysisSuggestionsInput
): Promise<TrendAnalysisSuggestionsOutput> {
  return provideTrendAnalysisSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'trendAnalysisSuggestionsPrompt',
  input: {schema: TrendAnalysisSuggestionsInputSchema},
  output: {schema: TrendAnalysisSuggestionsOutputSchema},
  prompt: `Based on the following fixed deposit details, provide high-level trend suggestions based on common FD patterns. Include a disclaimer that this is not financial advice.\n\nFD Amount: {{{fdAmount}}}\nInterest Rate: {{{interestRate}}}\nPeriod: {{{period}}}\nCompounding Frequency: {{{compoundingFrequency}}}\n\nSuggestions:`,
});

const provideTrendAnalysisSuggestionsFlow = ai.defineFlow(
  {
    name: 'provideTrendAnalysisSuggestionsFlow',
    inputSchema: TrendAnalysisSuggestionsInputSchema,
    outputSchema: TrendAnalysisSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
