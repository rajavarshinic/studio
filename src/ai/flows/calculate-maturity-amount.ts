'use server';

/**
 * @fileOverview A fixed deposit maturity amount calculator AI agent.
 *
 * - calculateMaturityAmount - A function that calculates the maturity amount of a fixed deposit.
 * - CalculateMaturityAmountInput - The input type for the calculateMaturityAmount function.
 * - CalculateMaturityAmountOutput - The return type for the calculateMaturityAmount function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateMaturityAmountInputSchema = z.object({
  principal: z
    .number()
    .describe('The principal amount of the fixed deposit.'),
  rate: z.number().describe('The annual interest rate (as a decimal).'),
  period: z.number().describe('The period of the fixed deposit in years.'),
  compoundingFrequency: z
    .enum(['annually', 'quarterly', 'monthly'])
    .describe('The compounding frequency of the fixed deposit.'),
  financialGoal: z
    .string()
    .optional()
    .describe('The user provided financial goal.'),
});
export type CalculateMaturityAmountInput = z.infer<
  typeof CalculateMaturityAmountInputSchema
>;

const CalculateMaturityAmountOutputSchema = z.object({
  maturityAmount: z
    .number()
    .describe('The calculated maturity amount of the fixed deposit.'),
  interestEarned: z
    .number()
    .describe('The total interest earned over the FD period.'),
  trendSuggestions: z
    .string()
    .describe(
      'Trend or next-step suggestions the user may wish to consider.'
    ),
});
export type CalculateMaturityAmountOutput = z.infer<
  typeof CalculateMaturityAmountOutputSchema
>;

export async function calculateMaturityAmount(
  input: CalculateMaturityAmountInput
): Promise<CalculateMaturityAmountOutput> {
  return calculateMaturityAmountFlow(input);
}

const calculateMaturityAmountPrompt = ai.definePrompt({
  name: 'calculateMaturityAmountPrompt',
  input: {schema: CalculateMaturityAmountInputSchema},
  output: {schema: CalculateMaturityAmountOutputSchema},
  prompt: `You are a financial expert specializing in fixed deposits.

Given the following information about a fixed deposit, calculate the maturity amount and the total interest earned.

Principal Amount: {{{principal}}}
Annual Interest Rate: {{{rate}}}
Period (in years): {{{period}}}
Compounding Frequency: {{{compoundingFrequency}}}

If the user has provided a financial goal: {{{financialGoal}}}, consider whether this fixed deposit would satisfy the financial goal, and generate trend suggestions.

Output should be comprehensive, and provide trend or next-step suggestions the user may wish to consider. Provide a disclaimer indicating that this should not be taken as financial advice.

Make sure to populate the trendSuggestions output field.

Ensure the maturityAmount and interestEarned fields are numbers.`,
});

const calculateMaturityAmountFlow = ai.defineFlow(
  {
    name: 'calculateMaturityAmountFlow',
    inputSchema: CalculateMaturityAmountInputSchema,
    outputSchema: CalculateMaturityAmountOutputSchema,
  },
  async input => {
    let n: number;
    switch (input.compoundingFrequency) {
      case 'annually':
        n = 1;
        break;
      case 'quarterly':
        n = 4;
        break;
      case 'monthly':
        n = 12;
        break;
      default:
        n = 1;
    }

    const maturityAmount = input.principal * Math.pow(1 + input.rate / n, n * input.period);
    const interestEarned = maturityAmount - input.principal;

    const promptResult = await calculateMaturityAmountPrompt({
      ...input,
      maturityAmount,
      interestEarned,
    });

    return {
      ...promptResult.output,
      maturityAmount,
      interestEarned,
    };
  }
);
