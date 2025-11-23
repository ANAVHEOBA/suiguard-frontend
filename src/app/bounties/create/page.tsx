import CreateBountyForm from '@/components/bounty/CreateBountyForm';
import WalletInfo from '@/components/wallet/WalletInfo';
import Link from 'next/link';

export default function CreateBountyPage() {
  return (
    <div className="min-h-screen bg-black pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/bounties"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-[#00ff88] transition-colors mb-4"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Bounties
          </Link>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Create Bounty Program
          </h1>
          <p className="text-base sm:text-lg text-zinc-400 max-w-3xl">
            Launch a bug bounty program for your Sui project. Set up rewards, define scope, and start receiving security reports from researchers worldwide.
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-[#00ff88]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm mb-1">Secure Storage</h3>
                <p className="text-xs text-zinc-500">
                  Program details stored on Walrus for decentralized, censorship-resistant access
                </p>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-[#00ff88]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm mb-1">Escrow Protection</h3>
                <p className="text-xs text-zinc-500">
                  Funds locked in smart contract escrow until vulnerabilities are verified
                </p>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-[#00ff88]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm mb-1">Instant Payouts</h3>
                <p className="text-xs text-zinc-500">
                  Automated payouts to researchers when reports are accepted
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Wallet Info */}
        <WalletInfo />

        {/* Form */}
        <CreateBountyForm />

        {/* Help Section */}
        <div className="mt-12 bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-3">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="text-zinc-300 font-medium mb-2">Setting Severity Tiers</h4>
              <p className="text-zinc-500 text-xs">
                We recommend setting Critical payouts 10-20x higher than Low severity. This encourages researchers to focus on the most critical issues.
              </p>
            </div>
            <div>
              <h4 className="text-zinc-300 font-medium mb-2">Program Duration</h4>
              <p className="text-zinc-500 text-xs">
                Most programs run for 90-180 days. You can always extend or add more funds later.
              </p>
            </div>
            <div>
              <h4 className="text-zinc-300 font-medium mb-2">Scope Definition</h4>
              <p className="text-zinc-500 text-xs">
                Clearly define what's in scope and what's not. This helps researchers focus their efforts and reduces noise.
              </p>
            </div>
            <div>
              <h4 className="text-zinc-300 font-medium mb-2">Contact Information</h4>
              <p className="text-zinc-500 text-xs">
                Provide a way for researchers to reach you for clarification or coordinated disclosure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
