# Premium AI-Powered Code Review API

A Next.js application demonstrating **x402 payment protocol** with Privy for pay-per-use AI code reviews. Users can submit code snippets and pay instantly with USDC for AI-powered feedback—no subscriptions required.

## Features

- **Pay-Per-Use Pricing**: Only pay when you need a review (1 USDC per review)
- **Instant AI Reviews**: Powered by Claude Sonnet 4.5 for expert-level code analysis
- **x402 Protocol**: Automatic, gasless USDC payments via HTTP
- **Privy Authentication**: Seamless wallet and email login with embedded wallets
- **No Subscriptions**: True consumption-based pricing model

## How x402 Works

The x402 payment protocol enables instant, automatic payments for APIs over HTTP:

1. **Client Request**: User submits code for review
2. **402 Response**: Server returns HTTP 402 with payment terms
3. **Payment Authorization**: User signs USDC transfer via Privy embedded wallet (gasless)
4. **Payment Submission**: Facilitator verifies signature and submits transaction onchain
5. **Content Delivery**: Server receives payment proof and returns AI review

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS
- **Authentication**: Privy (embedded wallets, email/wallet login)
- **Payments**: x402 protocol with USDC on Base
- **AI**: Anthropic Claude API (Sonnet 4.5)
- **Payment Facilitator**: Pay AI Network

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** 18+ installed
2. **Privy Account**: Sign up at [dashboard.privy.io](https://dashboard.privy.io)
3. **Anthropic API Key**: Get one at [console.anthropic.com](https://console.anthropic.com)
4. **USDC for Testing**: Get testnet USDC from [Circle's faucet](https://faucet.circle.com) for Base Sepolia

## Setup Instructions

### 1. Clone and Install

\`\`\`bash
cd privy-code-review
npm install
\`\`\`

### 2. Configure Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit \`.env.local\` with your credentials:

\`\`\`env
# Get from https://dashboard.privy.io
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id

# Get from https://console.anthropic.com
ANTHROPIC_API_KEY=your_anthropic_api_key

# Your wallet address to receive payments
RECIPIENT_WALLET_ADDRESS=0xYourWalletAddress
\`\`\`

### 3. Configure Privy Dashboard

1. Go to [dashboard.privy.io](https://dashboard.privy.io)
2. Create a new app or select existing
3. Enable **Embedded Wallets** in settings
4. Add your development URL: \`http://localhost:3000\`
5. Configure login methods: Email and Wallet
6. Select **Base** or **Base Sepolia** as your blockchain network
7. Copy your App ID to \`.env.local\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### For Users

1. **Login**: Click "Login" and connect with email or wallet
2. **Fund Wallet**: Ensure your Privy embedded wallet has USDC
   - For testnet: Use [Circle's USDC Faucet](https://faucet.circle.com)
   - For mainnet: Bridge USDC to Base network
3. **Submit Code**: Paste code and select programming language
4. **Get Review**: Click "Get Review" - payment happens automatically via x402
5. **View Results**: Receive instant AI-powered code analysis

### For Developers

#### API Endpoint: \`POST /api/review\`

**Without Payment (returns 402)**:
\`\`\`bash
curl -X POST http://localhost:3000/api/review \\
  -H "Content-Type: application/json" \\
  -d '{"code": "function test() { return true; }", "language": "javascript"}'
\`\`\`

**Response**:
\`\`\`json
{
  "error": "Payment Required"
}
\`\`\`

**Headers include**:
- \`Status: 402\`
- \`X-Accept-Payment\`: JSON with payment terms (amount, token, recipient, facilitator)

**With Payment**:

When using \`useX402Fetch\` from Privy, the hook automatically:
1. Detects the 402 response
2. Prompts user to sign payment authorization
3. Includes \`X-PAYMENT\` header with signed authorization
4. Retries request automatically

## Project Structure

\`\`\`
privy-code-review/
├── app/
│   ├── api/
│   │   └── review/
│   │       └── route.ts        # x402 API endpoint with payment verification
│   ├── layout.tsx              # Root layout with Privy provider
│   ├── page.tsx                # Main UI with code submission form
│   ├── providers.tsx           # Privy authentication provider
│   └── globals.css             # Global styles with Tailwind
├── public/                     # Static assets
├── .env.example               # Environment variables template
├── next.config.js             # Next.js configuration
├── tailwind.config.ts         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies and scripts
\`\`\`

## Key Implementation Details

### x402 Payment Flow

The \`/api/review/route.ts\` implements the complete x402 flow:

1. **Check Payment Header**: Looks for \`X-PAYMENT\` header
2. **Return 402 if Missing**: Includes payment terms in \`X-Accept-Payment\` header
3. **Verify Payment**: Decodes base64 payment authorization and validates:
   - Amount matches price (1 USDC)
   - Token is USDC contract address
   - Recipient matches configured wallet
4. **Submit to Facilitator**: Sends signature to Pay AI for onchain settlement
5. **Process Request**: Calls Anthropic Claude API for code review
6. **Return Result**: Delivers AI review to client

### Frontend Integration

The \`page.tsx\` uses Privy's \`useX402Fetch\` hook:

\`\`\`typescript
const { wrapFetchWithPayment } = useX402Fetch();

const fetchWithPayment = wrapFetchWithPayment({
  fetch,
  maxValue: BigInt(1000000), // 1 USDC max
});

const response = await fetchWithPayment('/api/review', {
  method: 'POST',
  body: JSON.stringify({ code, language }),
});
\`\`\`

The hook handles all payment logic automatically.

## Network Configuration

### Testnet (Base Sepolia)

- **Network**: Base Sepolia
- **USDC Contract**: \`0x036CbD53842c5426634e7929541eC2318f3dCF7e\`
- **Facilitator**: \`https://facilitator.payai.network\`
- **Faucet**: [Circle USDC Faucet](https://faucet.circle.com)

### Mainnet (Base)

- **Network**: Base
- **USDC Contract**: \`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913\`
- **Facilitator**: \`https://facilitator.payai.network\`

To switch networks, update the \`USDC_CONTRACT_ADDRESS\` in \`app/api/review/route.ts\` and configure your Privy app for the correct network.

## Customization

### Adjust Review Price

Edit \`REVIEW_PRICE_USDC\` in \`app/api/review/route.ts\`:

\`\`\`typescript
const REVIEW_PRICE_USDC = '2000000'; // 2 USDC (6 decimals)
\`\`\`

Don't forget to update the UI text in \`page.tsx\`.

### Change AI Model

Modify the model in \`performCodeReview()\`:

\`\`\`typescript
const message = await anthropic.messages.create({
  model: 'claude-opus-4-20250514', // Use Opus for deeper analysis
  // ...
});
\`\`\`

### Use Different Facilitator

Update \`FACILITATOR_URL\` in \`route.ts\`:

\`\`\`typescript
const FACILITATOR_URL = 'https://facilitator.corbits.dev';
\`\`\`

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Update Privy app settings with production URL
5. Deploy

### Environment Variables for Production

Ensure these are set in your hosting platform:
- \`NEXT_PUBLIC_PRIVY_APP_ID\`
- \`ANTHROPIC_API_KEY\`
- \`RECIPIENT_WALLET_ADDRESS\`

## Security Considerations

1. **API Key Protection**: Never expose \`ANTHROPIC_API_KEY\` client-side
2. **Payment Validation**: Always verify payment amount, token, and recipient
3. **Facilitator Trust**: Only use reputable facilitator services
4. **Rate Limiting**: Consider adding rate limits to prevent abuse
5. **Input Validation**: Sanitize code input to prevent injection attacks

## Troubleshooting

### "Payment Required" error persists

- Check that your Privy wallet has sufficient USDC
- Verify you're on the correct network (Base or Base Sepolia)
- Ensure Privy app is configured for embedded wallets

### API returns 500 error

- Check \`ANTHROPIC_API_KEY\` is valid and has credits
- Verify \`RECIPIENT_WALLET_ADDRESS\` is set correctly
- Check server logs for specific error messages

### Payment verification fails

- Confirm USDC contract address matches your network
- Verify facilitator URL is correct and reachable
- Check payment amount matches expected price

## Resources

- [Privy Documentation](https://docs.privy.io)
- [x402 Protocol Spec](https://docs.privy.io/recipes/x402)
- [Anthropic API Docs](https://docs.anthropic.com)
- [Base Network](https://base.org)
- [Circle USDC](https://www.circle.com/en/usdc)

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a pull request.

---

Built with ❤️ using Next.js, Privy, and Claude AI
