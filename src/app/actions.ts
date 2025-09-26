"use server";

import { z } from "zod";
import { calculateMaturityAmount, CalculateMaturityAmountInput, CalculateMaturityAmountOutput } from "@/ai/flows/calculate-maturity-amount";

const formSchema = z.object({
  principal: z.coerce.number().min(1, "Principal amount must be greater than 0."),
  rate: z.coerce.number().min(0.1, "Interest rate must be positive.").max(100, "Interest rate seems too high."),
  period: z.coerce.number().min(1, "Investment period must be at least 1 year."),
  compoundingFrequency: z.enum(['annually', 'quarterly', 'monthly']),
  financialGoal: z.string().optional(),
});

export type FormState = {
  data?: CalculateMaturityAmountOutput & { principal: number };
  error?: string;
  message?: string;
}

export async function calculateMaturityAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const validatedFields = formSchema.safeParse({
      principal: formData.get('principal'),
      rate: formData.get('rate'),
      period: formData.get('period'),
      compoundingFrequency: formData.get('compoundingFrequency'),
      financialGoal: formData.get('financialGoal'),
    });

    if (!validatedFields.success) {
      const errorMessages = validatedFields.error.errors.map((e) => e.message).join(", ");
      return { error: `Invalid input: ${errorMessages}` };
    }
    
    const { principal, rate, period, compoundingFrequency, financialGoal } = validatedFields.data;

    const flowInput: CalculateMaturityAmountInput = {
      principal,
      rate: rate / 100, // Convert percentage to decimal
      period,
      compoundingFrequency,
      financialGoal,
    };
    
    const result = await calculateMaturityAmount(flowInput);

    return { data: { ...result, principal } };
  } catch (e) {
    console.error(e);
    return { error: "An unexpected error occurred while calculating. Please try again." };
  }
}
