// OAuth Callback Page
// Handles the redirect from OAuth providers after user authentication

'use client';

import { useEffect } from 'react';
import { useZkLogin } from '@/hooks/useZkLogin';
import Link from 'next/link';

export default function AuthCallbackPage() {
  const { handleOAuthCallback, isLoading, error } = useZkLogin();

  useEffect(() => {
    // Process the OAuth callback
    handleOAuthCallback();
  }, [handleOAuthCallback]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-lg shadow-lg p-6 sm:p-8 text-center">
        {isLoading && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-[#00ff88] mx-auto mb-4"></div>
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-2">
              Completing Authentication...
            </h2>
            <p className="text-sm sm:text-base text-zinc-400">
              Generating your zero-knowledge proof. This may take a few moments.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-[#00ff88] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Home
              </Link>
            </div>
          </>
        )}

        {error && (
          <>
            <div className="text-red-500 text-4xl sm:text-5xl mb-4">⚠️</div>
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-2">
              Authentication Failed
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 mb-6 break-words">{error}</p>

            <div className="flex flex-col gap-3">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Go to Home Page
              </Link>
              <Link
                href="/dashboard"
                className="text-sm text-zinc-500 hover:text-[#00ff88] transition-colors"
              >
                Or try Dashboard →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
