'use client';

import { useState } from 'react';
import { AuthButton } from './AuthModal';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full bg-black/90 backdrop-blur-xl border-b border-[#00ff88]/20 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 sm:gap-3 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 bg-gradient-to-br from-[#00ff88] to-[#00cc6a] rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-white">SuiGuard</div>
              <div className="text-[10px] text-zinc-500 -mt-1 hidden sm:block">Secure Bug Bounties</div>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6">
            <a href="/" className="text-sm text-zinc-400 hover:text-[#00ff88] transition-colors">
              Home
            </a>
            <a href="/bounties" className="text-sm text-zinc-400 hover:text-[#00ff88] transition-colors">
              Browse Programs
            </a>
            <a href="/forums" className="text-sm text-zinc-400 hover:text-[#00ff88] transition-colors">
              Forums
            </a>
            <a href="/messages" className="text-sm text-zinc-400 hover:text-[#00ff88] transition-colors">
              Messages
            </a>
            <a href="/dashboard" className="text-sm text-zinc-400 hover:text-[#00ff88] transition-colors">
              Dashboard
            </a>
            <a href="/bounties/create" className="text-sm text-zinc-400 hover:text-[#00ff88] transition-colors">
              Create Bounty
            </a>
          </div>

          {/* Right Side - CTA + Mobile Menu */}
          <div className="flex items-center gap-3">
            {/* Auth Button (Wallet or zkLogin) */}
            <AuthButton />

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-zinc-800 hover:border-[#00ff88]/50 transition-colors"
            >
              {isMenuOpen ? (
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-zinc-800 py-4 space-y-3">
            <a
              href="/"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-400 hover:text-[#00ff88] hover:bg-zinc-900/50 rounded-lg transition-colors"
            >
              Home
            </a>
            <a
              href="/bounties"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-400 hover:text-[#00ff88] hover:bg-zinc-900/50 rounded-lg transition-colors"
            >
              Browse Programs
            </a>
            <a
              href="/forums"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-400 hover:text-[#00ff88] hover:bg-zinc-900/50 rounded-lg transition-colors"
            >
              Forums
            </a>
            <a
              href="/messages"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-400 hover:text-[#00ff88] hover:bg-zinc-900/50 rounded-lg transition-colors"
            >
              Messages
            </a>
            <a
              href="/dashboard"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-400 hover:text-[#00ff88] hover:bg-zinc-900/50 rounded-lg transition-colors"
            >
              Dashboard
            </a>
            <a
              href="/bounties/create"
              onClick={() => setIsMenuOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-400 hover:text-[#00ff88] hover:bg-zinc-900/50 rounded-lg transition-colors"
            >
              Create Bounty
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
