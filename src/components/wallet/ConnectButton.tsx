'use client';

import { ConnectButton as DappKitConnectButton, useCurrentAccount, useSuiClientQuery } from '@mysten/dapp-kit';
import { useState } from 'react';

export default function ConnectButton() {
  const account = useCurrentAccount();
  const [isOpen, setIsOpen] = useState(false);

  // Fetch balance for connected account
  const { data: balance } = useSuiClientQuery(
    'getBalance',
    {
      owner: account?.address || '',
    },
    {
      enabled: !!account?.address,
      refetchInterval: 10000, // Refetch every 10 seconds
    }
  );

  // Format wallet address for display
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Format balance for display
  const formatBalance = (rawBalance: string | undefined) => {
    if (!rawBalance) return '0.00';
    const sui = Number(rawBalance) / 1_000_000_000; // Convert from MIST to SUI
    return sui.toFixed(2);
  };

  return (
    <div className="relative">
      {!account ? (
        // Not connected - show connect button
        <DappKitConnectButton
          connectText="Connect Wallet"
          className="px-4 sm:px-5 py-2 bg-[#00ff88] hover:bg-[#00cc6a] rounded-lg text-xs sm:text-sm font-semibold text-black transition-all hover:shadow-lg hover:shadow-[#00ff88]/20"
        />
      ) : (
        // Connected - show wallet info with dropdown
        <div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-[#00ff88]/50 rounded-lg text-xs sm:text-sm font-semibold text-white transition-all"
          >
            <div className="w-2 h-2 bg-[#00ff88] rounded-full"></div>
            <div className="flex flex-col items-start">
              <span className="hidden sm:inline">{formatAddress(account.address)}</span>
              <span className="sm:hidden">{account.address.slice(0, 4)}...</span>
              <span className="text-[10px] sm:text-xs text-zinc-400 font-normal">
                {formatBalance(balance?.totalBalance)} SUI
              </span>
            </div>
            <svg
              className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {isOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsOpen(false)}
              ></div>

              {/* Menu */}
              <div className="absolute right-0 mt-2 w-64 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl z-50">
                <div className="p-4">
                  <div className="mb-3">
                    <div className="text-xs text-zinc-500 mb-1">Balance</div>
                    <div className="text-2xl font-bold text-[#00ff88] mb-3">
                      {formatBalance(balance?.totalBalance)} SUI
                    </div>
                    <div className="text-xs text-zinc-500 mb-1">Connected Address</div>
                    <div className="text-sm text-white font-mono break-all">
                      {account.address}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(account.address);
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm text-white transition-colors mb-2"
                  >
                    Copy Address
                  </button>

                  <DappKitConnectButton
                    connectText="Connect Wallet"
                    className="w-full px-3 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg text-sm text-red-400 transition-colors"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
