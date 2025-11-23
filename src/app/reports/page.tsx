'use client';

import { useCurrentAccount } from '@mysten/dapp-kit';
import Link from 'next/link';

export default function ReportsPage() {
  const account = useCurrentAccount();

  if (!account) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 mb-6">
              <svg className="w-8 h-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Connect Your Wallet</h2>
            <p className="text-zinc-400 mb-8">
              Please connect your wallet to view your vulnerability reports
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            My Reports
          </h1>
          <p className="text-zinc-400 text-lg">
            Track your submitted vulnerability reports and their status
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="text-zinc-400 text-sm mb-1">Total Reports</div>
            <div className="text-3xl font-bold text-white">0</div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="text-zinc-400 text-sm mb-1">Accepted</div>
            <div className="text-3xl font-bold text-[#00ff88]">0</div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="text-zinc-400 text-sm mb-1">Under Review</div>
            <div className="text-3xl font-bold text-yellow-500">0</div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="text-zinc-400 text-sm mb-1">Total Earned</div>
            <div className="text-3xl font-bold text-white">0 <span className="text-lg text-zinc-400">SUI</span></div>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-800 mb-6">
              <svg className="w-8 h-8 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">No Reports Yet</h3>
            <p className="text-zinc-400 mb-8 max-w-md mx-auto">
              You haven't submitted any vulnerability reports yet. Browse active bounty programs and start hunting for bugs!
            </p>
            <Link
              href="/bounties"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#00ff88] to-[#00cc6a] text-black font-semibold rounded-lg hover:opacity-90 transition-opacity"
            >
              Browse Bounties
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-gradient-to-br from-[#00ff88]/10 to-[#00cc6a]/5 border border-[#00ff88]/20 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-lg bg-[#00ff88]/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">How to Submit a Report</h4>
              <ol className="text-sm text-zinc-300 space-y-2 list-decimal list-inside">
                <li>Browse active bounty programs and select one</li>
                <li>Click "Submit Report" and provide detailed information about the vulnerability</li>
                <li>Your report will be encrypted and stored securely on Walrus</li>
                <li>The program owner and triagers will review your submission</li>
                <li>If accepted, you'll receive the payout based on severity</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
