'use client';

import { useSuiClientQuery } from '@mysten/dapp-kit';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { toSUI, MIN_ESCROW_SUI, NETWORK } from '@/lib/constants';

export default function WalletInfo() {
  const { address, isAuthenticated, authMethod } = useUnifiedAuth();

  // Get wallet balance
  const { data: balance, isLoading } = useSuiClientQuery(
    'getBalance',
    {
      owner: address || '',
    },
    {
      enabled: !!address,
    }
  );

  if (!isAuthenticated || !address) {
    return null;
  }

  const suiBalance = balance ? toSUI(BigInt(balance.totalBalance)) : 0;

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 bg-[#00ff88] rounded-full"></div>
            <span className="text-sm text-zinc-400">
              {authMethod === 'zklogin' ? 'Authenticated (zkLogin)' : 'Wallet Connected'}
            </span>
          </div>
          <div className="text-xs text-zinc-500 font-mono break-all">
            {address}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <div className="text-xs text-zinc-500 mb-1">Network</div>
            <div className="text-sm font-semibold text-white">
              Sui {NETWORK.charAt(0).toUpperCase() + NETWORK.slice(1)}
            </div>
          </div>

          <div className="border-l border-zinc-800 pl-6">
            <div className="text-xs text-zinc-500 mb-1">Balance</div>
            <div className="text-lg font-bold text-[#00ff88]">
              {isLoading ? (
                <span className="text-sm text-zinc-500">Loading...</span>
              ) : (
                <span>{suiBalance.toLocaleString()} SUI</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {!isLoading && suiBalance < MIN_ESCROW_SUI && (
        <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <div className="text-sm font-semibold text-yellow-500 mb-1">Insufficient Balance</div>
              <div className="text-xs text-yellow-400/80">
                You need at least {MIN_ESCROW_SUI} SUI to create a bounty program. Get testnet SUI from the{' '}
                <a
                  href="https://faucet.sui.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-yellow-300"
                >
                  Sui Faucet
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
