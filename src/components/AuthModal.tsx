// Authentication Modal Component
// Provides choice between wallet connection and zkLogin

'use client';

import React, { useState, useEffect } from 'react';
import { ConnectButton } from '@mysten/dapp-kit';
import { ZkLoginButtonGroup } from './ZkLoginButton';
import { useZkLogin } from '@/hooks/useZkLogin';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { suiClient } from '@/lib/sui/client';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

export function AuthModal({
  isOpen,
  onClose,
  title = 'Connect to SuiGuard',
  subtitle = 'Choose your preferred authentication method',
}: AuthModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 min-h-screen">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-[#00ff88]/20 z-10">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-400 hover:text-[#00ff88] transition-colors p-1 rounded-lg hover:bg-gray-800"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h2>
          <p className="text-gray-400 text-sm">{subtitle}</p>
        </div>

        {/* Auth options - Stacked vertically */}
        <div className="space-y-4">
          {/* zkLogin Button */}
          <ZkLoginButtonGroup />

          {/* Divider */}
          <div className="flex items-center gap-4 py-2">
            <div className="h-px flex-1 bg-gray-700" />
            <span className="text-sm text-gray-500 font-medium">OR</span>
            <div className="h-px flex-1 bg-gray-700" />
          </div>

          {/* Wallet Connection Button */}
          <ConnectButton connectText="Connect Wallet" />
        </div>

        {/* Footer info */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            Secure authentication powered by Sui blockchain
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Button to trigger auth modal
 */
export function AuthButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [balance, setBalance] = useState<string | null>(null);
  const account = useCurrentAccount();
  const { session, logout } = useZkLogin();

  // Determine active address
  const activeAddress = account?.address || session?.address || null;
  const authMethod = account ? 'wallet' : session ? 'zklogin' : null;

  // Fetch balance when address changes
  useEffect(() => {
    if (!activeAddress) {
      setBalance(null);
      return;
    }

    const fetchBalance = async () => {
      try {
        const balanceData = await suiClient.getBalance({
          owner: activeAddress,
        });
        const suiBalance = (Number(balanceData.totalBalance) / 1_000_000_000).toFixed(4);
        setBalance(suiBalance);
      } catch (error) {
        console.error('Error fetching balance:', error);
        setBalance('0.0000');
      }
    };

    fetchBalance();
    // Refresh balance every 30 seconds
    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, [activeAddress]);

  // Copy address to clipboard
  const copyAddress = async () => {
    if (!activeAddress) return;
    try {
      await navigator.clipboard.writeText(activeAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  // If user is connected (either wallet or zkLogin)
  if (activeAddress) {
    return (
      <div className="flex items-center gap-2">
        {/* Balance and Address Display */}
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-900 to-gray-800 rounded-lg border border-[#00ff88]/20">
          {/* Balance */}
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-semibold text-white">
              {balance || '...'} SUI
            </span>
          </div>

          <div className="w-px h-4 bg-gray-700" />

          {/* Address */}
          <button
            onClick={copyAddress}
            className="flex items-center gap-1.5 hover:bg-gray-700/50 px-2 py-1 rounded transition-colors"
            title="Click to copy address"
          >
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-sm font-medium text-gray-300">
              {activeAddress.slice(0, 6)}...{activeAddress.slice(-4)}
            </span>
            {copied ? (
              <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>

          {/* Auth method indicator */}
          {authMethod === 'zklogin' && (
            <span className="text-xs text-gray-500 bg-gray-700/50 px-2 py-0.5 rounded capitalize">
              Google
            </span>
          )}
        </div>

        {/* Logout/Disconnect Button */}
        {authMethod === 'zklogin' ? (
          <button
            onClick={logout}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/20"
          >
            Logout
          </button>
        ) : (
          <ConnectButton />
        )}
      </div>
    );
  }

  // Not authenticated - show connect button
  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-6 py-2.5 bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00ff88] text-black font-semibold rounded-lg transition-all shadow-lg hover:shadow-[#00ff88]/20"
      >
        Connect
      </button>

      <AuthModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
