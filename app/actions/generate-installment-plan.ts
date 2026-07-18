"use server"

import { generateObject } from 'ai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { z } from 'zod'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

export interface Installment {
    date: string
    amount: number
    note?: string
}

export interface InstallmentPlan {
    planName: string
    description: string
    durationMonths: number
    totalAmount: number
    installments: Installment[]
}

// Zod Schema for Vercel AI SDK
const installmentPlanSchema = z.object({
    plans: z.array(
        z.object({
            planName: z.string(),
            description: z.string(),
            durationMonths: z.number(),
            totalAmount: z.number(),
            installments: z.array(
                z.object({
                    date: z.string().describe("ISO Date string YYYY-MM-DD"),
                    amount: z.number(),
                    note: z.string().optional()
                })
            )
        })
    )
})

// Function to fix installment dates if they exceed due date
function fixInstallmentDates(plans: InstallmentPlan[], dueDate: string): InstallmentPlan[] {
    const dueDateObj = new Date(dueDate)
    const today = new Date()
    
    return plans.map(plan => {
        const fixedInstallments = plan.installments.map((installment, index) => {
            const installmentDate = new Date(installment.date)
            
            // If installment date is after due date, recalculate
            if (installmentDate > dueDateObj) {
                // Distribute installments evenly between today and due date
                const totalInstallments = plan.installments.length
                const timeSpan = dueDateObj.getTime() - today.getTime()
                const intervalMs = timeSpan / (totalInstallments + 1)
                
                const newDate = new Date(today.getTime() + (intervalMs * (index + 1)))
                
                return {
                    ...installment,
                    date: newDate.toISOString().split('T')[0]
                }
            }
            
            return installment
        })
        
        return {
            ...plan,
            installments: fixedInstallments
        }
    })
}

export async function generateInstallmentPlans(
    amount: number,
    currency: string = "KRW",
    dueDate: string,
    borrowerName: string = "Borrower"
): Promise<{ plans?: InstallmentPlan[]; error?: string }> {
    if (!GEMINI_API_KEY) {
        console.error("Server Action: Missing GEMINI_API_KEY")
        return { error: "Gemini API key is not configured in the environment variables." }
    }

    const google = createGoogleGenerativeAI({
        apiKey: GEMINI_API_KEY,
    });

    // Calculate days until due date
    const today = new Date()
    const dueDateObj = new Date(dueDate)
    const daysUntilDue = Math.ceil((dueDateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    const monthsUntilDue = Math.floor(daysUntilDue / 30)

    const prompt = `
    You are an empathetic but professional financial mediator assistant for an app called TrustFirst.
    Your goal is to generate 3 distinct, realistic, and fair installment repayment plans for a debt.
    
    CONTEXT:
    - Debt Amount: ${amount} ${currency}
    - Original Due Date: ${dueDate}
    - Days Until Due Date: ${daysUntilDue} days
    - Borrower Name: ${borrowerName}
    - Today's Date: ${new Date().toISOString().split('T')[0]}

    CRITICAL REQUIREMENTS:
    1. ALL INSTALLMENT DATES MUST BE ON OR BEFORE THE DUE DATE: ${dueDate}
       - This is MANDATORY. No installment can have a date after ${dueDate}.
       - The final installment MUST be on or before ${dueDate}.
    
    2. Generate exactly 3 plans based on available time until due date:
       - Plan A: "Aggressive Repayment" (${Math.max(2, Math.ceil(monthsUntilDue * 0.4))} months - Shortest time, higher installments, clears debt fast).
       - Plan B: "Balanced Approach" (${Math.max(3, Math.ceil(monthsUntilDue * 0.7))} months - Moderate installment amounts and duration).
       - Plan C: "Flexible Repayment" (${Math.max(4, monthsUntilDue)} months - Smaller installments spread over maximum available time).
    
    3. The sum of all 'amount' fields in 'installments' MUST equal exactly ${amount}.
    
    4. Installment dates should be logical:
       - Start the first installment within 7-14 days from today
       - Space installments evenly (monthly or bi-weekly depending on plan duration)
       - Ensure the LAST installment date is on or before ${dueDate}
    
    5. Provide a helpful description for each plan explaining who it's best for.
    
    6. Set durationMonths accurately based on the actual time span of installments.
    
    OUTPUT FORMAT:
    Return structured JSON matching the schema. Remember: NO dates after ${dueDate}!
    `

    try {
        const { object } = await generateObject({
            model: google('gemini-3.5-flash'), // Using Vercel AI SDK Google provider
            schema: installmentPlanSchema,
            prompt: prompt,
            temperature: 0.7,
        });

        // Ensure dates are not out of bounds
        const fixedPlans = fixInstallmentDates(object.plans as InstallmentPlan[], dueDate);

        return { plans: fixedPlans };
    } catch (error: any) {
        console.error("[GeneratePlans] Error calling AI API:", error);
        return { error: error.message || "An unexpected error occurred during AI generation." };
    }
}
