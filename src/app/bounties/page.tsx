'use client';

import { useBountyPrograms, useBountyStats } from '@/hooks/useBountyPrograms';
import { BountyCard, BountyCardSkeleton } from '@/components/bounty/BountyCard';
import { useState } from 'react';
import Link from 'next/link';

export default function BountiesPage() {
  const { data: programs, isLoading, error } = useBountyPrograms();
  const { data: stats } = useBountyStats();
  const [filter, setFilter] = useState<'all' | 'active' | 'paused'>('all');

  // Filter programs based on status
  const filteredPrograms = programs?.filter((program) => {
    if (filter === 'all') return true;
    if (filter === 'active') return program.status === true;
    if (filter === 'paused') return program.status === false;
    return true;
  });

  return (
    <div className="min-h-screen bg-black pt-16">
      {/* Hero Section */}
      <div className="border-b border-zinc-800 py-8 sm:py-12">
        <div className="container mx-auto px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-[#00ff88] transition-colors mb-4"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 text-white">Bug Bounty Programs</h1>
          <p className="text-base sm:text-lg text-zinc-400 mb-6 sm:mb-8">
            Discover vulnerabilities, earn rewards, and help secure the Sui ecosystem
          </p>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
                <div className="text-3xl font-bold text-[#00ff88]">{stats.totalPrograms}</div>
                <div className="text-sm text-zinc-500">Total Programs</div>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
                <div className="text-3xl font-bold text-[#00ff88]">{stats.activePrograms}</div>
                <div className="text-sm text-zinc-500">Active Programs</div>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
                <div className="text-3xl font-bold text-[#00ff88]">
                  {stats.totalEscrow.toLocaleString()}
                </div>
                <div className="text-sm text-zinc-500">Total Rewards (SUI)</div>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
                <div className="text-3xl font-bold text-[#00ff88]">
                  {stats.totalPaid.toLocaleString()}
                </div>
                <div className="text-sm text-zinc-500">Total Paid (SUI)</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                filter === 'all'
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-[#00ff88]/50'
              }`}
            >
              All Programs
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                filter === 'active'
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-[#00ff88]/50'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter('paused')}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                filter === 'paused'
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-[#00ff88]/50'
              }`}
            >
              Paused
            </button>
          </div>

          <div className="text-sm text-zinc-500">
            {filteredPrograms?.length || 0} program{filteredPrograms?.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <BountyCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Failed to load bounty programs</p>
            <p className="text-red-500 text-sm">{error.message}</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredPrograms?.length === 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-white mb-2">
              {filter === 'all' ? 'No Bounty Programs Yet' : `No ${filter} Programs`}
            </h3>
            <p className="text-zinc-400 mb-6">
              {filter === 'all'
                ? 'Be the first to create a bug bounty program!'
                : 'Try changing the filter to see more programs.'}
            </p>
            {filter === 'all' && (
              <a
                href="/bounties/create"
                className="inline-block bg-[#00ff88] text-black px-6 py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors"
              >
                Create Bounty Program
              </a>
            )}
          </div>
        )}

        {/* Programs Grid */}
        {!isLoading && !error && filteredPrograms && filteredPrograms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((program) => (
              <BountyCard key={program.id} program={program} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
