import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

// Payment configuration
const REVIEW_PRICE_USDC = '1000000'; // 1 USDC (6 decimals)
const USDC_CONTRACT_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'; // Base mainnet USDC
const FACILITATOR_URL = 'https://facilitator.payai.network'; // Pay AI facilitator
const RECIPIENT_ADDRESS = process.env.RECIPIENT_WALLET_ADDRESS || '';

interface PaymentHeader {
  signature: string;
  deadline: string;
  nonce: string;
  from: string;
  to: string;
  value: string;
  token: string;
}

// Verify payment with facilitator
async function verifyPayment(paymentHeader: string): Promise<boolean> {
  try {
    const decoded = Buffer.from(paymentHeader, 'base64').toString('utf-8');
    const payment: PaymentHeader = JSON.parse(decoded);

    // Verify payment amount matches expected price
    if (payment.value !== REVIEW_PRICE_USDC) {
      console.error('Payment amount mismatch');
      return false;
    }

    // Verify token is USDC
    if (payment.token.toLowerCase() !== USDC_CONTRACT_ADDRESS.toLowerCase()) {
      console.error('Invalid token');
      return false;
    }

    // Verify recipient
    if (payment.to.toLowerCase() !== RECIPIENT_ADDRESS.toLowerCase()) {
      console.error('Invalid recipient');
      return false;
    }

    // Submit payment to facilitator for onchain settlement
    const response = await fetch(`${FACILITATOR_URL}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    });

    if (!response.ok) {
      console.error('Facilitator rejected payment');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Payment verification error:', error);
    return false;
  }
}

// Perform AI code review using Claude
async function performCodeReview(code: string, language?: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }

  const anthropic = new Anthropic({ apiKey });

  const prompt = `You are an expert code reviewer. Analyze the following ${language || 'code'} and provide:

1. Code Quality Assessment (rate 1-10)
2. Security Issues (if any)
3. Performance Concerns
4. Best Practices Violations
5. Specific Recommendations for Improvement

Code to review:
\`\`\`${language || ''}
${code}
\`\`\`

Provide a comprehensive, actionable review.`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  return content.type === 'text' ? content.text : 'Unable to generate review';
}

export async function POST(request: NextRequest) {
  try {
    // Check for payment header
    const paymentHeader = request.headers.get('x-payment');

    if (!paymentHeader) {
      // No payment provided - return 402 with payment terms
      return new NextResponse(
        JSON.stringify({
          error: 'Payment Required',
          message: 'This API requires payment to access',
        }),
        {
          status: 402,
          headers: {
            'Content-Type': 'application/json',
            'X-Accept-Payment': JSON.stringify({
              type: 'eip3009-transfer',
              network: 'base',
              recipient: RECIPIENT_ADDRESS,
              amount: REVIEW_PRICE_USDC,
              token: USDC_CONTRACT_ADDRESS,
              facilitator: FACILITATOR_URL,
            }),
          },
        }
      );
    }

    // Verify payment
    const paymentValid = await verifyPayment(paymentHeader);

    if (!paymentValid) {
      return NextResponse.json(
        { error: 'Invalid or insufficient payment' },
        { status: 402 }
      );
    }

    // Payment verified - process the code review request
    const body = await request.json();
    const { code, language } = body;

    if (!code) {
      return NextResponse.json(
        { error: 'Code is required' },
        { status: 400 }
      );
    }

    // Perform AI code review
    const review = await performCodeReview(code, language);

    return NextResponse.json({
      success: true,
      review,
      cost: REVIEW_PRICE_USDC,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
