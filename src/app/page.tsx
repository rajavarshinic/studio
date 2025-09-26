"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { calculateMaturityAction, FormState } from "./actions";
import { useToast } from "@/hooks/use-toast";
import { ResultsPieChart } from "@/components/results-pie-chart";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { IndianRupee, CalendarDays, Landmark, Loader2, Percent, PiggyBank, Sparkles, Target } from "lucide-react";

const initialState: FormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Calculating...
        </>
      ) : "Calculate Maturity"}
    </Button>
  );
}

export default function Home() {
  const [state, formAction] = useActionState(calculateMaturityAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.error,
      });
    }
  }, [state, toast]);
  
  const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-2">
            <PiggyBank className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-headline font-bold text-foreground">
              Rajavarshini C's Smart FD
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Your AI-powered Fixed Deposit companion for smarter savings.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>FD Calculator</CardTitle>
              <CardDescription>
                Enter your Fixed Deposit details to calculate maturity.
              </CardDescription>
            </CardHeader>
            <form ref={formRef} action={formAction}>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="principal"><Landmark className="inline-block mr-2 h-4 w-4" />Principal Amount (₹)</Label>
                  <Input id="principal" name="principal" type="number" placeholder="e.g., 100000" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rate"><Percent className="inline-block mr-2 h-4 w-4" />Annual Interest Rate (%)</Label>
                  <Input id="rate" name="rate" type="number" step="0.01" placeholder="e.g., 6.5" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="period"><CalendarDays className="inline-block mr-2 h-4 w-4" />Period (in years)</Label>
                  <Input id="period" name="period" type="number" placeholder="e.g., 5" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="compoundingFrequency">Compounding Frequency</Label>
                  <Select name="compoundingFrequency" defaultValue="quarterly" required>
                    <SelectTrigger id="compoundingFrequency">
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="annually">Annually</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                   <Label htmlFor="financialGoal"><Target className="inline-block mr-2 h-4 w-4" />Financial Goal (Optional)</Label>
                  <Textarea
                    id="financialGoal"
                    name="financialGoal"
                    placeholder="e.g., 'Down payment for a car', 'Child's education'"
                  />
                  <p className="text-xs text-muted-foreground">Let our AI evaluate if this FD helps you meet your goal.</p>
                </div>
              </CardContent>
              <CardFooter>
                <SubmitButton />
              </CardFooter>
            </form>
          </Card>

          <div className="space-y-8">
            {state.data ? (
              <>
                <Card className="bg-card">
                   <CardHeader>
                    <CardTitle className="text-center text-2xl">Maturity Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-center">
                    <div>
                      <CardDescription>Maturity Amount</CardDescription>
                      <p className="text-4xl font-bold text-primary">{currencyFormatter.format(state.data.maturityAmount)}</p>
                    </div>
                    <div>
                      <CardDescription>Total Interest Earned</CardDescription>
                      <p className="text-2xl font-semibold text-[hsl(var(--chart-2))]">{currencyFormatter.format(state.data.interestEarned)}</p>
                    </div>
                  </CardContent>
                </Card>
                
                <ResultsPieChart principal={state.data.principal} interest={state.data.interestEarned} />

                <Alert>
                  <Sparkles className="h-4 w-4" />
                  <AlertTitle>AI-Powered Trend Analysis</AlertTitle>
                  <AlertDescription>
                    {state.data.trendSuggestions}
                  </AlertDescription>
                </Alert>
              </>
            ) : (
               <Card className="w-full min-h-[500px] flex flex-col items-center justify-center text-center p-8">
                <CardHeader>
                  <div className="mx-auto bg-secondary p-4 rounded-full">
                    <IndianRupee className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <CardTitle className="mt-4">Your Results Await</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Your calculated maturity amount, interest, and AI-powered suggestions will appear here once you fill out the form.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
