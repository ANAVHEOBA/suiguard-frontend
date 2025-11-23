'use client';

import Link from 'next/link';
import { type BountyProgram } from '@/lib/sui/queries';

interface BountyCardProps {
  program: BountyProgram;
}

export function BountyCard({ program }: BountyCardProps) {
  const maxPayout = Math.max(
    program.criticalAmount,
    program.highAmount,
    program.mediumAmount,
    program.lowAmount,
    program.informationalAmount
  );

  const isActive = program.status;
  const isExpired = Date.now() > program.expiresAt;

  return (
    <Link href={`/bounties/${program.id}`}>
      <div className="border border-zinc-800 rounded-lg p-6 hover:border-[#00ff88]/50 transition-all cursor-pointer bg-zinc-900/50 backdrop-blur">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-1">
              {program.name}
            </h3>
            <p className="text-sm text-zinc-400 line-clamp-2">
              {program.description}
            </p>
          </div>

          {/* Status Badge */}
          <div className="ml-4">
            {isExpired ? (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-zinc-800 text-zinc-400">
                Expired
              </span>
            ) : isActive ? (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-[#00ff88]/20 text-[#00ff88]">
                Active
              </span>
            ) : (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-yellow-900/20 text-yellow-400">
                Paused
              </span>
            )}
          </div>
        </div>

        {/* Reward Info */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-3">
            <p className="text-xs text-zinc-500 mb-1">Max Reward</p>
            <p className="text-2xl font-bold text-[#00ff88]">
              {maxPayout.toLocaleString()} SUI
            </p>
          </div>

          <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-3">
            <p className="text-xs text-zinc-500 mb-1">Total Pool</p>
            <p className="text-2xl font-bold text-white">
              {program.escrowBalance.toLocaleString()} SUI
            </p>
          </div>
        </div>

        {/* Severity Tiers */}
        <div className="mb-4">
          <p className="text-xs font-medium text-zinc-500 mb-2">Reward Tiers</p>
          <div className="grid grid-cols-5 gap-2">
            <div className="text-center">
              <div className="text-xs text-zinc-600 mb-1">Critical</div>
              <div className="text-sm font-semibold text-red-400">
                {program.criticalAmount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-zinc-600 mb-1">High</div>
              <div className="text-sm font-semibold text-orange-400">
                {program.highAmount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-zinc-600 mb-1">Medium</div>
              <div className="text-sm font-semibold text-yellow-400">
                {program.mediumAmount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-zinc-600 mb-1">Low</div>
              <div className="text-sm font-semibold text-blue-400">
                {program.lowAmount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-zinc-600 mb-1">Info</div>
              <div className="text-sm font-semibold text-zinc-400">
                {program.informationalAmount}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between pt-4 border-t border-zinc-800 text-sm text-zinc-400">
          <div className="flex items-center gap-4">
            <span>{program.totalReports} reports</span>
            <span className="text-zinc-700">•</span>
            <span>{program.totalPaid.toFixed(2)} SUI paid</span>
          </div>
          <div className="text-xs text-zinc-600">
            {program.durationDays} days
          </div>
        </div>
      </div>
    </Link>
  );
}

export function BountyCardSkeleton() {
  return (
    <div className="border border-zinc-800 rounded-lg p-6 bg-zinc-900/50 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="h-6 bg-zinc-800 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-zinc-800 rounded w-full"></div>
        </div>
        <div className="ml-4">
          <div className="h-6 w-16 bg-zinc-800 rounded-full"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-3">
          <div className="h-3 bg-zinc-700 rounded w-20 mb-2"></div>
          <div className="h-8 bg-zinc-700 rounded w-24"></div>
        </div>
        <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-3">
          <div className="h-3 bg-zinc-700 rounded w-20 mb-2"></div>
          <div className="h-8 bg-zinc-700 rounded w-24"></div>
        </div>
      </div>

      <div className="mb-4">
        <div className="h-3 bg-zinc-800 rounded w-24 mb-2"></div>
        <div className="grid grid-cols-5 gap-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="text-center">
              <div className="h-3 bg-zinc-800 rounded w-12 mx-auto mb-1"></div>
              <div className="h-4 bg-zinc-800 rounded w-8 mx-auto"></div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
        <div className="h-4 bg-zinc-800 rounded w-32"></div>
        <div className="h-3 bg-zinc-800 rounded w-16"></div>
      </div>
    </div>
  );
}
