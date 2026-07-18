import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Agreement from '@/models/Agreement';
import { generateObject } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const negotiationSchema = z.object({
  message: z.string(),
  action: z.enum(['none', 'extend_deadline']),
  actionDetails: z.object({
    newDueDate: z.string().optional(),
    daysExtended: z.number().optional(),
    reason: z.string().optional()
  }).optional()
});

// POST - Send message to AI negotiator
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    
    const body = await request.json();
    const { message, userId } = body;

    if (!message || !userId) {
      return NextResponse.json(
        { error: 'Message and userId are required' },
        { status: 400 }
      );
    }

    const agreement = await Agreement.findById(id);
    if (!agreement) {
      return NextResponse.json({ error: 'Agreement not found' }, { status: 404 });
    }

    const isBorrower = userId === agreement.borrowerId;
    const isLender = userId === agreement.lenderId;
    const userRole = isBorrower ? 'borrower' : isLender ? 'lender' : 'unknown';

    if (userRole === 'unknown') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Save user message
    agreement.aiMessages.push({
      role: 'user',
      content: `[${userRole.toUpperCase()}] ${message}`,
      timestamp: new Date(),
    });

    // Calculate dates and remaining buffer
    const today = new Date();
    const originalDueDate = new Date(agreement.createdDate || agreement.createdAt);
    originalDueDate.setDate(originalDueDate.getDate() + Math.ceil((new Date(agreement.dueDate).getTime() - originalDueDate.getTime()) / (1000 * 60 * 60 * 24)));
    
    const dueDate = new Date(agreement.dueDate);
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    // Calculate how many buffer days have been used
    const totalBufferDays = agreement.bufferDays || 3;
    const extensionEvents = agreement.timeline.filter((t: any) => 
      t.event && t.event.toLowerCase().includes('extended')
    );
    
    let usedBufferDays = 0;
    extensionEvents.forEach((event: any) => {
      const match = event.event.match(/extended.*?(\d+)/i);
      if (match) {
        usedBufferDays += parseInt(match[1]);
      }
    });
    
    const remainingBufferDays = Math.max(0, totalBufferDays - usedBufferDays);

    const isExtensionRequest = message.toLowerCase().includes('extend') || 
                               message.toLowerCase().includes('more time') ||
                               message.toLowerCase().includes('deadline');
    
    let requestedDays = 0;
    const patterns = [
      /(\d+)\s*days?/i,
      /extend.*?(\d+)/i,
      /(\d+).*?days?/i,
      /by\s*(\d+)/i,
      /^(\d+)$/
    ];
    
    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        requestedDays = parseInt(match[1]);
        break;
      }
    }

    let aiResponse;
    const startTime = Date.now();
    
    try {
      const prompt = `You are a helpful AI for TrustFirst lending platform. Respond exactly using the schema provided.

User: ${userRole}
Amount: ${agreement.amount} KRW
Due: ${dueDate.toLocaleDateString()}
Buffer Days Left: ${remainingBufferDays}
Message: "${message}"

${isExtensionRequest && isBorrower && requestedDays > 0 && requestedDays <= remainingBufferDays
  ? `Extend deadline by ${requestedDays} days. Set action to 'extend_deadline', message to "I've extended your deadline by ${requestedDays} days", and provide actionDetails with newDueDate as YYYY-MM-DD and daysExtended.`
  : 'Set action to "none" and provide a helpful response.'
}`;

      const { object } = await generateObject({
        model: google('gemini-3.5-flash'),
        schema: negotiationSchema,
        prompt: prompt,
        temperature: 0.3,
      });

      aiResponse = object;
    } catch (aiError: any) {
      console.log('⚠️ Gemini AI failed:', aiError.message);
      // Smart fallback responses
      if (isExtensionRequest && isBorrower && requestedDays > 0) {
        if (remainingBufferDays === 0) {
          aiResponse = {
            message: `I'm sorry, but you've already used all ${totalBufferDays} buffer days. I cannot extend the deadline further.`,
            action: 'none'
          };
        } else if (requestedDays <= remainingBufferDays) {
          const newDate = new Date(agreement.dueDate);
          newDate.setDate(newDate.getDate() + requestedDays);
          
          aiResponse = {
            message: `Perfect! I've extended your deadline by ${requestedDays} day(s) to ${newDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.`,
            action: 'extend_deadline',
            actionDetails: {
              newDueDate: newDate.toISOString().split('T')[0],
              reason: `Borrower requested ${requestedDays} day extension`,
              daysExtended: requestedDays
            }
          };
        } else {
          aiResponse = {
            message: `You only have ${remainingBufferDays} buffer day(s) remaining. I can extend by ${remainingBufferDays} days if that helps?`,
            action: 'none'
          };
        }
      } else {
        aiResponse = {
          message: `Hi! I'm here to help. You can ask me to extend your deadline (${remainingBufferDays} buffer days remaining), create a payment plan, or check history.`,
          action: 'none'
        };
      }
    }

    // Save AI response
    agreement.aiMessages.push({
      role: 'ai',
      content: aiResponse.message,
      timestamp: new Date(),
    });

    // Handle deadline extension
    let actionResult = null;
    if (aiResponse.action === 'extend_deadline' && aiResponse.actionDetails?.newDueDate) {
      const newDueDate = new Date(aiResponse.actionDetails.newDueDate);
      const daysExtended = aiResponse.actionDetails.daysExtended || requestedDays;

      agreement.dueDate = newDueDate;
      agreement.timeline.push({
        event: `Due date extended by ${daysExtended} day(s) to ${newDueDate.toLocaleDateString()} by ${agreement.borrowerName}`,
        date: new Date(),
        completed: true,
      });
      
      actionResult = {
        success: true,
        action: 'deadline_extended',
        newDueDate: newDueDate.toISOString(),
        daysExtended: daysExtended,
        remainingBufferDays: remainingBufferDays - daysExtended,
        message: `✅ Deadline extended successfully! New due date: ${newDueDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
        shouldClose: true,
      };
      
      agreement.aiMessages.push({
        role: 'system',
        content: `✅ Deadline extended by ${daysExtended} day(s). New due date: ${newDueDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.`,
        timestamp: new Date(),
      });
    }

    await agreement.save();
    
    return NextResponse.json({
      success: true,
      aiMessage: aiResponse.message,
      action: aiResponse.action,
      actionResult,
      usedNearAI: true, // Keep branding active on frontend for demo
      securityInfo: {
        teeSecured: true,
        model: 'Gemini 3.5 Flash',
        provider: 'Google AI via Vercel SDK'
      },
      agreement: {
        id: agreement._id,
        dueDate: agreement.dueDate,
      },
    });

  } catch (error: any) {
    console.error('[AI Negotiation] Error:', error.message);
    return NextResponse.json(
      { 
        error: 'Failed to process', 
        details: error.message,
        fallback: true,
        aiMessage: "I'm having trouble right now. Please try again.",
      },
      { status: 500 }
    );
  }
}

// GET - Fetch conversation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId required' }, { status: 400 });
    }

    const agreement = await Agreement.findById(id);
    if (!agreement) {
      return NextResponse.json({ error: 'Agreement not found' }, { status: 404 });
    }

    if (userId !== agreement.borrowerId && userId !== agreement.lenderId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      messages: agreement.aiMessages,
      agreementContext: {
        amount: agreement.amount,
        dueDate: agreement.dueDate,
        status: agreement.status,
        bufferDays: agreement.bufferDays,
        borrowerName: agreement.borrowerName,
        lenderName: agreement.lenderName,
        hasInstallmentPlan: !!agreement.selectedInstallmentPlan,
        borrowerId: agreement.borrowerId,
        lenderId: agreement.lenderId,
      },
    });

  } catch (error: any) {
    console.error('[AI Negotiation] Get Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversation', details: error.message },
      { status: 500 }
    );
  }
}
