# Quick Start Guide

Get your Premium Code Review API running in 5 minutes!

## Step 1: Install Dependencies

The dependencies are already installed. If you need to reinstall:

\`\`\`bash
npm install
\`\`\`

## Step 2: Get API Keys

### Privy App ID
1. Go to [https://dashboard.privy.io](https://dashboard.privy.io)
2. Sign up or log in
3. Click "Create an App" or select existing app
4. Copy your **App ID** from the dashboard
5. In the left sidebar, go to **Settings** → **Basics**
6. Under "Allowed domains", add: \`http://localhost:3000\`
7. Go to **Settings** → **Chains** and enable **Base** or **Base Sepolia**

### Anthropic API Key
1. Go to [https://console.anthropic.com](https://console.anthropic.com)
2. Sign up or log in
3. Go to **API Keys** section
4. Click **Create Key**
5. Copy your API key (starts with \`sk-ant-...\`)

## Step 3: Create Environment File

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit \`.env.local\`:

\`\`\`env
NEXT_PUBLIC_PRIVY_APP_ID=clabcdef123456789  # Your Privy App ID
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx         # Your Anthropic API key
RECIPIENT_WALLET_ADDRESS=0xYourAddress        # Your wallet address
\`\`\`

## Step 4: Run the App

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

## Step 5: Test the App

### For Testing (Testnet)

1. **Login** with email or wallet
2. **Get Test USDC**:
   - Go to [Circle USDC Faucet](https://faucet.circle.com)
   - Select **Base Sepolia**
   - Enter your Privy wallet address
   - Request USDC
3. **Update Contract Address** for testnet in \`app/api/review/route.ts\`:
   \`\`\`typescript
   const USDC_CONTRACT_ADDRESS = '0x036CbD53842c5426634e7929541eC2318f3dCF7e'; // Base Sepolia
   \`\`\`
4. **Submit Code** and test the payment flow

### For Production (Mainnet)

1. Configure Privy for **Base Mainnet**
2. Ensure your users have real USDC on Base
3. Use the production USDC address (already in code):
   \`\`\`typescript
   const USDC_CONTRACT_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'; // Base Mainnet
   \`\`\`

## Troubleshooting

### Can't login?
- Check \`NEXT_PUBLIC_PRIVY_APP_ID\` is correct
- Verify \`http://localhost:3000\` is in Privy's allowed domains

### Payment fails?
- Ensure wallet has USDC on the correct network (Base or Base Sepolia)
- Check Privy app is configured for the right chain
- Verify USDC contract address matches your network

### API error?
- Confirm \`ANTHROPIC_API_KEY\` is valid
- Check you have API credits in your Anthropic account

## What to Try

1. **Test with JavaScript**:
   \`\`\`javascript
   function calculateTotal(items) {
     let total = 0;
     for (let i = 0; i < items.length; i++) {
       total += items[i].price;
     }
     return total;
   }
   \`\`\`

2. **Test with Python**:
   \`\`\`python
   def find_duplicates(arr):
       seen = []
       duplicates = []
       for item in arr:
           if item in seen:
               duplicates.append(item)
           else:
               seen.append(item)
       return duplicates
   \`\`\`

3. **Test with Solidity**:
   \`\`\`solidity
   contract Token {
       mapping(address => uint) public balances;

       function transfer(address to, uint amount) public {
           balances[msg.sender] -= amount;
           balances[to] += amount;
       }
   }
   \`\`\`

The AI will provide detailed feedback on security, performance, and best practices!

## Next Steps

- Customize the review price in \`app/api/review/route.ts\`
- Modify the AI prompt for different review styles
- Add rate limiting to prevent abuse
- Deploy to Vercel for production use

## Support

- [Privy Docs](https://docs.privy.io)
- [x402 Spec](https://docs.privy.io/recipes/x402)
- [Anthropic API](https://docs.anthropic.com)

Happy coding! 🚀
