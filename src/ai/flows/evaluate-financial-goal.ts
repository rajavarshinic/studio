'use server';

/**
 * @fileOverview This file defines a Genkit flow for evaluating whether the entered FD amounts would satisfy a particular financial goal.
 *
 * - evaluateFinancialGoal - A function that evaluates if the FD investment aligns with financial objectives.
 * - EvaluateFinancialGoalInput - The input type for the evaluateFinancialGoal function.
 * - EvaluateFinancialGoalOutput - The return type for the evaluateFinancialGoal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateFinancialGoalInputSchema = z.object({
  fdAmount: z.number().describe('The amount invested in the fixed deposit.'),
  interestRate: z.number().describe('The annual interest rate of the fixed deposit (e.g., 0.05 for 5%).'),
  period: z.number().describe('The period of the fixed deposit in years.'),
  compoundingFrequency: z
    .enum(['quarterly', 'annually'])
    .describe('The compounding frequency of the fixed deposit.'),
  financialGoal: z.string().describe('The specific financial goal the user wants to achieve.'),
});
export type EvaluateFinancialGoalInput = z.infer<typeof EvaluateFinancialGoalInputSchema>;

const EvaluateFinancialGoalOutputSchema = z.object({
  isGoalSatisfied: z
    .boolean()
    .describe(
      'Whether the projected maturity amount is likely to satisfy the stated financial goal.'
    ),
  analysis: z
    .string()
    .describe(
      'An analysis of whether the FD is likely to meet the financial goal, and any suggestions for improvement.'
    ),
});
export type EvaluateFinancialGoalOutput = z.infer<typeof EvaluateFinancialGoalOutputSchema>;

export async function evaluateFinancialGoal(input: EvaluateFinancialGoalInput): Promise<EvaluateFinancialGoalOutput> {
  return evaluateFinancialGoalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateFinancialGoalPrompt',
  input: {schema: EvaluateFinancialGoalInputSchema},
  output: {schema: EvaluateFinancialGoalOutputSchema},
  prompt: `You are a financial advisor specializing in fixed deposit (FD) investments. A user has provided the following information about their FD and their financial goal:

FD Amount: {{{fdAmount}}}
Interest Rate: {{{interestRate}}}
Period: {{{period}}} years
Compounding Frequency: {{{compoundingFrequency}}}
Financial Goal: {{{financialGoal}}}

Calculate the projected maturity amount of the FD, taking into account the compounding frequency.  Analyze whether the projected maturity amount is likely to satisfy the user's stated financial goal.

Determine whether the goal is satisfied.  Provide a brief explanation of your determination.  Include suggestions for how the user could modify the FD (amount, interest rate, or period) to better achieve their financial goal, or other suggestions to meet the goal.

Return whether the goal is satisfied in the isGoalSatisfied field and include your analysis in the analysis field.
`,
});

const evaluateFinancialGoalFlow = ai.defineFlow(
  {
    name: 'evaluateFinancialGoalFlow',
    inputSchema: EvaluateFinancialGoalInputSchema,
    outputSchema: EvaluateFinancialGoalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
