'use client';

import { useState } from 'react';
import { usePrivy, useX402Fetch } from '@privy-io/react-auth';

export default function Home() {
  const { ready, authenticated, login, logout, user } = usePrivy();
  const { wrapFetchWithPayment } = useX402Fetch();

  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [review, setReview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitReview = async () => {
    if (!code.trim()) {
      setError('Please enter some code to review');
      return;
    }

    setLoading(true);
    setError(null);
    setReview(null);

    try {
      // Wrap fetch with x402 payment handling
      const fetchWithPayment = wrapFetchWithPayment({
        fetch,
        maxValue: BigInt(1000000), // Max 1 USDC
      });

      const response = await fetchWithPayment('/api/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, language }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get review');
      }

      const data = await response.json();
      setReview(data.review);
    } catch (err) {
      console.error('Review error:', err);
      setError(err instanceof Error ? err.message : 'Failed to get code review');
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Premium Code Review API
          </h1>
          {authenticated ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {user?.email?.address || user?.wallet?.address?.slice(0, 8) + '...'}
              </span>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={login}
              className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition"
            >
              Login
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {!authenticated ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
              AI-Powered Code Reviews
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              Get instant, expert-level code reviews using Claude AI
            </p>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-4xl mb-2">💰</div>
                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Pay Per Use</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Only 1 USDC per review
                </p>
              </div>
              <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-4xl mb-2">⚡</div>
                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Instant Reviews</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get feedback in seconds
                </p>
              </div>
              <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-4xl mb-2">🔒</div>
                <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">No Subscription</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Pay only when you need it
                </p>
              </div>
            </div>
            <button
              onClick={login}
              className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition text-lg"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Code Input */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                Submit Code for Review
              </h2>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Programming Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="go">Go</option>
                  <option value="rust">Rust</option>
                  <option value="solidity">Solidity</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Code
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste your code here..."
                  rows={15}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={handleSubmitReview}
                disabled={loading || !code.trim()}
                className="w-full px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {loading ? 'Processing...' : 'Get Review (1 USDC)'}
              </button>

              {error && (
                <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                </div>
              )}
            </div>

            {/* Review Output */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
                AI Review
              </h2>

              {review ? (
                <div className="prose dark:prose-invert max-w-none">
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg whitespace-pre-wrap text-sm">
                    {review}
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🤖</div>
                    <p>Your AI-powered review will appear here</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            How it works
          </h3>
          <div className="grid md:grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div>
              <div className="font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                1. Connect Wallet
              </div>
              <p>Login with your email or wallet using Privy</p>
            </div>
            <div>
              <div className="font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                2. Submit Code
              </div>
              <p>Paste your code and select the language</p>
            </div>
            <div>
              <div className="font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                3. Automatic Payment
              </div>
              <p>1 USDC is automatically paid via x402 protocol</p>
            </div>
            <div>
              <div className="font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                4. Get Review
              </div>
              <p>Receive instant AI-powered feedback from Claude</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
