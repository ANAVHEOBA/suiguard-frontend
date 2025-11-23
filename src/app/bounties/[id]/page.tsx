'use client';

import { use } from 'react';
import { useBountyProgram, useBountyProgramDetails } from '@/hooks/useBountyPrograms';
import Link from 'next/link';
import { useCurrentAccount } from '@mysten/dapp-kit';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function BountyDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const account = useCurrentAccount();

  const { data: program, isLoading: programLoading, error: programError } = useBountyProgram(id);
  const {
    data: details,
    isLoading: detailsLoading,
    error: detailsError,
  } = useBountyProgramDetails(program?.walrusBlobId);

  const isOwner = account?.address === program?.owner;
  const isActive = program?.status;
  const isExpired = program ? Date.now() > program.expiresAt : false;

  if (programLoading) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-zinc-800 rounded w-1/3 mb-4"></div>
            <div className="h-6 bg-zinc-800 rounded w-1/4 mb-8"></div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8">
              <div className="h-4 bg-zinc-800 rounded w-full mb-4"></div>
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-zinc-800 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (programError || !program) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Program not found</p>
            <p className="text-red-500 text-sm mb-4">
              {programError?.message || 'The bounty program could not be loaded'}
            </p>
            <Link
              href="/bounties"
              className="text-[#00ff88] hover:text-[#00cc6a] font-medium"
            >
              ← Back to Programs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="container mx-auto px-4 py-8">
        {/* Back Link */}
        <Link
          href="/bounties"
          className="inline-flex items-center text-[#00ff88] hover:text-[#00cc6a] mb-6 transition-colors"
        >
          ← Back to Programs
        </Link>

        {/* Header */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 sm:p-6 lg:p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
                {program.name}
              </h1>
              <p className="text-sm sm:text-base text-zinc-400">{program.description}</p>
            </div>

            {/* Status Badge */}
            <div className="flex-shrink-0">
              {isExpired ? (
                <span className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-full bg-zinc-800 text-zinc-400">
                  Expired
                </span>
              ) : isActive ? (
                <span className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-full bg-[#00ff88]/20 text-[#00ff88]">
                  Active
                </span>
              ) : (
                <span className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-full bg-yellow-900/20 text-yellow-400">
                  Paused
                </span>
              )}
            </div>
          </div>

          {/* Owner Badge */}
          {isOwner && (
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#00ff88]/20 text-[#00ff88] rounded-full text-sm font-medium">
              <span>👑</span>
              <span>You own this program</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Program Details from Walrus */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 sm:p-6 lg:p-8">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-4">
                Program Details
              </h2>

              {detailsLoading && (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-zinc-800 rounded w-full"></div>
                  <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
                  <div className="h-4 bg-zinc-800 rounded w-5/6"></div>
                </div>
              )}

              {detailsError && (
                <div className="bg-yellow-900/20 border border-yellow-800 rounded p-4 text-sm text-yellow-400">
                  Could not load full program details from storage
                </div>
              )}

              {details && (
                <div className="space-y-6">
                  {/* Scope */}
                  {details.scope && details.scope.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-white mb-2">Scope</h3>
                      <ul className="list-disc list-inside space-y-1 text-zinc-300">
                        {details.scope.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Out of Scope */}
                  {details.outOfScope && details.outOfScope.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-white mb-2">
                        Out of Scope
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-zinc-300">
                        {details.outOfScope.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Rules */}
                  {details.rules && details.rules.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-white mb-2">Rules</h3>
                      <ul className="list-disc list-inside space-y-1 text-zinc-300">
                        {details.rules.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Links */}
                  <div className="pt-4 border-t border-zinc-800">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {details.website && (
                        <div>
                          <p className="text-sm text-zinc-500 mb-1">Website</p>
                          <a
                            href={details.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#00ff88] hover:text-[#00cc6a] text-sm transition-colors"
                          >
                            {details.website}
                          </a>
                        </div>
                      )}
                      {details.documentation && (
                        <div>
                          <p className="text-sm text-zinc-500 mb-1">Documentation</p>
                          <a
                            href={details.documentation}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#00ff88] hover:text-[#00cc6a] text-sm transition-colors"
                          >
                            View Docs
                          </a>
                        </div>
                      )}
                      {details.contactEmail && (
                        <div>
                          <p className="text-sm text-zinc-500 mb-1">Contact</p>
                          <a
                            href={`mailto:${details.contactEmail}`}
                            className="text-[#00ff88] hover:text-[#00cc6a] text-sm transition-colors"
                          >
                            {details.contactEmail}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Reward Tiers */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-white mb-4">Reward Tiers</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-500/10 border border-red-500/20 rounded">
                  <span className="font-medium text-red-400">Critical</span>
                  <span className="font-bold text-red-400">
                    {program.criticalAmount} SUI
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-500/10 border border-orange-500/20 rounded">
                  <span className="font-medium text-orange-400">High</span>
                  <span className="font-bold text-orange-400">
                    {program.highAmount} SUI
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/20 rounded">
                  <span className="font-medium text-yellow-400">Medium</span>
                  <span className="font-bold text-yellow-400">
                    {program.mediumAmount} SUI
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/20 rounded">
                  <span className="font-medium text-blue-400">Low</span>
                  <span className="font-bold text-blue-400">
                    {program.lowAmount} SUI
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-zinc-800/50 border border-zinc-700 rounded">
                  <span className="font-medium text-zinc-400">Informational</span>
                  <span className="font-bold text-zinc-400">
                    {program.informationalAmount} SUI
                  </span>
                </div>
              </div>
            </div>

            {/* Program Stats */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-white mb-4">Statistics</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-zinc-500 mb-1">Total Pool</p>
                  <p className="text-2xl font-bold text-[#00ff88]">
                    {program.escrowBalance.toLocaleString()} SUI
                  </p>
                </div>
                <div className="pt-4 border-t border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">Total Reports</span>
                    <span className="font-semibold text-white">
                      {program.totalReports}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">Total Paid</span>
                    <span className="font-semibold text-white">
                      {program.totalPaid.toFixed(2)} SUI
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">Duration</span>
                    <span className="font-semibold text-white">
                      {program.durationDays} days
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button */}
            {isActive && (
              <Link
                href={`/bounties/${program.id}/submit`}
                className="block w-full bg-[#00ff88] text-black py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors text-center"
              >
                Submit Report
              </Link>
            )}

            {!isActive && (
              <div className="w-full bg-zinc-800 text-zinc-500 py-3 rounded-lg font-medium text-center cursor-not-allowed">
                Program Paused
              </div>
            )}

            {/* Owner Actions */}
            {isOwner && (
              <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-4">
                <h4 className="font-semibold text-[#00ff88] mb-3">
                  Program Management
                </h4>
                <Link
                  href={`/bounties/${program.id}/manage`}
                  className="block w-full bg-[#00ff88] text-black py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors text-center"
                >
                  Manage Program
                </Link>
              </div>
            )}

            {/* Program ID */}
            <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
              <p className="text-xs text-zinc-500 mb-1">Program ID</p>
              <p className="text-xs font-mono text-zinc-300 break-all">
                {program.id}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
