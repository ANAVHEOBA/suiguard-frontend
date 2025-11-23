'use client';

import { useState } from 'react';
import { useBountyPrograms } from '@/hooks/useBountyPrograms';
import BountyCard from './BountyCard';
import Link from 'next/link';

// Helper function to map BountyProgram to BountyCard props
function getBountySeverity(criticalAmount: number): 'Critical' | 'High' | 'Medium' | 'Low' {
  if (criticalAmount >= 100) return 'Critical';
  if (criticalAmount >= 50) return 'High';
  if (criticalAmount >= 10) return 'Medium';
  return 'Low';
}

function formatSuiAmount(amount: number): string {
  // Amount is already in SUI, just format it nicely
  return `${amount.toLocaleString()} SUI`;
}

function getLogoEmoji(name: string): string {
  const firstChar = name.charAt(0).toUpperCase();
  // Map some common names to emojis
  const emojiMap: Record<string, string> = {
    'C': '🌊',
    'S': '💎',
    'P': '🔮',
    'D': '🎯',
    'N': '🚀',
    'M': '⚡',
  };
  return emojiMap[firstChar] || '🔒';
}

export default function ActiveBounties() {
  const { data: allBounties, isLoading } = useBountyPrograms();
  const [filter, setFilter] = useState<'all' | 'critical' | 'high'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter bounties by active status
  const activeBounties = allBounties?.filter(b => b.status) || [];

  // Apply severity filter (estimate based on critical amount)
  const filteredBounties = activeBounties.filter(bounty => {
    if (filter === 'critical') {
      return bounty.criticalAmount >= 100; // 100+ SUI
    }
    if (filter === 'high') {
      return bounty.criticalAmount >= 50 && bounty.criticalAmount < 100; // 50-100 SUI
    }
    return true;
  });

  // Apply search filter
  const searchedBounties = searchQuery
    ? filteredBounties.filter(b =>
        b.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : filteredBounties;

  // Take first 6 for homepage display
  const displayBounties = searchedBounties.slice(0, 6);

  return (
    <section id="bounties" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1 sm:mb-2">Active Bounties</h2>
            <p className="text-sm sm:text-base text-zinc-500">Discover live bug bounty programs on Sui</p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap flex-shrink-0 transition-colors ${
                filter === 'all'
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('critical')}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap flex-shrink-0 transition-colors ${
                filter === 'critical'
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              Critical
            </button>
            <button
              onClick={() => setFilter('high')}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap flex-shrink-0 transition-colors ${
                filter === 'high'
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              High Reward
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6 sm:mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bounties..."
              className="w-full px-4 sm:px-6 py-3 sm:py-4 pr-24 sm:pr-32 bg-zinc-900/50 border border-zinc-800 rounded-xl text-sm sm:text-base text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 sm:px-6 py-1.5 sm:py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 sm:p-6 animate-pulse"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-lg" />
                  <div className="flex-1">
                    <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-zinc-800 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-8 bg-zinc-800 rounded w-1/2 mb-4" />
                <div className="h-3 bg-zinc-800 rounded w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && displayBounties.length === 0 && (
          <div className="text-center py-12 sm:py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-white mb-2">No bounties found</h3>
            <p className="text-zinc-500 mb-6">
              {searchQuery
                ? `No results for "${searchQuery}". Try a different search term.`
                : filter !== 'all'
                ? 'No bounties match the selected filter. Try viewing all bounties.'
                : 'No active bounty programs yet. Be the first to create one!'}
            </p>
            {(searchQuery || filter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilter('all');
                }}
                className="px-6 py-2.5 bg-[#00ff88] hover:bg-[#00cc6a] text-black rounded-lg font-medium transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Bounty Grid */}
        {!isLoading && displayBounties.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {displayBounties.map((bounty) => (
                <Link key={bounty.id} href={`/bounties/${bounty.id}`}>
                  <BountyCard
                    title={bounty.name}
                    company={bounty.name}
                    logo={getLogoEmoji(bounty.name)}
                    maxBounty={formatSuiAmount(bounty.criticalAmount)}
                    category="Smart Contract"
                    severity={getBountySeverity(bounty.criticalAmount)}
                    submissions={bounty.totalReports}
                    verified={bounty.status}
                  />
                </Link>
              ))}
            </div>

            {/* Load More */}
            {searchedBounties.length > 6 && (
              <div className="text-center mt-8 sm:mt-12">
                <Link href="/bounties">
                  <button className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-sm sm:text-base text-white font-medium transition-colors">
                    View All {searchedBounties.length} Bounties
                  </button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
