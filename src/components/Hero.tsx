'use client';

import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { AuthButton } from './AuthModal';
import { NETWORK } from '@/lib/constants';
import Link from 'next/link';

export default function Hero() {
  const { isAuthenticated } = useUnifiedAuth();
  return (
    <section className="pt-24 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 sm:space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-full">
            <div className="w-2 h-2 bg-[#00ff88] rounded-full animate-pulse"></div>
            <span className="text-xs sm:text-sm text-[#00ff88] font-medium">
              Live on Sui {NETWORK.charAt(0).toUpperCase() + NETWORK.slice(1)}
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold px-2">
            <span className="text-white">Secure the </span>
            <span className="bg-gradient-to-r from-[#00ff88] to-[#00cc6a] bg-clip-text text-transparent">
              Sui Ecosystem
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-zinc-400 max-w-3xl mx-auto leading-relaxed px-4">
            Decentralized bug bounty platform powered by Nautilus TEEs and Walrus storage.
            <span className="block sm:inline"> Submit exploits safely, get paid fairly.</span>
          </p>

          {/* Stats */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 pt-6 sm:pt-8">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#00ff88]">Growing</div>
              <div className="text-xs sm:text-sm text-zinc-500">Total Bounties</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-zinc-800"></div>
            <div className="w-full sm:w-auto h-px sm:h-auto sm:w-px bg-zinc-800 sm:bg-transparent"></div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#00ff88]">Active</div>
              <div className="text-xs sm:text-sm text-zinc-500">Programs</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-zinc-800"></div>
            <div className="w-full sm:w-auto h-px sm:h-auto sm:w-px bg-zinc-800 sm:bg-transparent"></div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#00ff88]">Secure</div>
              <div className="text-xs sm:text-sm text-zinc-500">Platform</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-6 sm:pt-8 px-4 sm:px-0">
            {isAuthenticated ? (
              <>
                <Link
                  href="/bounties"
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-[#00ff88] hover:bg-[#00cc6a] rounded-lg text-sm sm:text-base font-semibold text-black transition-all hover:shadow-lg hover:shadow-[#00ff88]/20 text-center"
                >
                  Browse Programs
                </Link>
                <Link
                  href="/bounties/create"
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-sm sm:text-base font-semibold text-white transition-all text-center"
                >
                  Create Bounty Program
                </Link>
              </>
            ) : (
              <div className="text-center">
                <p className="text-zinc-400 text-sm mb-4">Connect your wallet or sign in with zkLogin to get started</p>
                <AuthButton />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
