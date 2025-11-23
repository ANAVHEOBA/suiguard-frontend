'use client';

import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { useResearcherReports } from '@/hooks/useReports';
import { getTotalClaimable, getTotalEarned, isPayoutClaimable } from '@/lib/sui/reportQueries';
import { SEVERITY_LABELS, CATEGORY_LABELS, REPORT_STATUS_LABELS } from '@/lib/constants';
import Link from 'next/link';
import { useClaimPayout } from '@/hooks/useClaimPayout';

export default function DashboardPage() {
  const { address, isAuthenticated } = useUnifiedAuth();
  const { data: reports, isLoading, error } = useResearcherReports(address ?? undefined);
  const { mutate: claimPayout, isPending: isClaimingPayout } = useClaimPayout();

  const totalEarned = reports ? getTotalEarned(reports) : 0;
  const totalClaimable = reports ? getTotalClaimable(reports) : 0;
  const totalReports = reports?.length || 0;
  const acceptedReports = reports?.filter(r => r.status === 2).length || 0;

  const handleClaimPayout = (reportId: string, amount: number) => {
    claimPayout(
      { reportId },
      {
        onSuccess: () => {
          alert(`Successfully claimed ${amount} SUI!`);
        },
        onError: (err) => {
          alert(err.message || 'Failed to claim payout');
        },
      }
    );
  };

  // Get severity color
  const getSeverityColor = (severity: number) => {
    switch (severity) {
      case 0: return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 1: return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 2: return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 3: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 4: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  // Get status color
  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'text-blue-400 bg-blue-500/10';
      case 1: return 'text-yellow-400 bg-yellow-500/10';
      case 2: return 'text-green-400 bg-green-500/10';
      case 3: return 'text-red-400 bg-red-500/10';
      case 4: return 'text-zinc-400 bg-zinc-500/10';
      case 5: return 'text-zinc-400 bg-zinc-500/10';
      case 6: return 'text-[#00ff88] bg-[#00ff88]/10';
      default: return 'text-zinc-400 bg-zinc-500/10';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-6 text-center">
            <p className="text-yellow-400 font-medium mb-2">Not Authenticated</p>
            <p className="text-zinc-400 text-sm">Please connect your wallet or sign in with zkLogin to view your dashboard</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Researcher Dashboard</h1>
          <p className="text-zinc-400">Track your bug reports and earnings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <p className="text-sm text-zinc-500 mb-1">Total Reports</p>
            <p className="text-3xl font-bold text-white">{totalReports}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <p className="text-sm text-zinc-500 mb-1">Accepted</p>
            <p className="text-3xl font-bold text-[#00ff88]">{acceptedReports}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <p className="text-sm text-zinc-500 mb-1">Total Earned</p>
            <p className="text-3xl font-bold text-[#00ff88]">{totalEarned.toLocaleString()} SUI</p>
          </div>
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-6">
            <p className="text-sm text-[#00ff88]/70 mb-1">Claimable</p>
            <p className="text-3xl font-bold text-[#00ff88]">{totalClaimable.toLocaleString()} SUI</p>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00ff88] mx-auto mb-4"></div>
            <p className="text-zinc-400">Loading your reports...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Failed to load reports</p>
            <p className="text-red-500 text-sm">{error.message}</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && reports?.length === 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-white mb-2">No Reports Yet</h3>
            <p className="text-zinc-400 mb-6">
              You haven't submitted any bug reports yet. Start hunting for vulnerabilities!
            </p>
            <Link
              href="/bounties"
              className="inline-block bg-[#00ff88] text-black px-6 py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors"
            >
              Browse Bounty Programs
            </Link>
          </div>
        )}

        {/* Reports List */}
        {!isLoading && !error && reports && reports.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">Your Reports</h2>

            {reports.map((report) => {
              const canClaim = isPayoutClaimable(report, address!);

              return (
                <div
                  key={report.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 sm:p-6 hover:border-zinc-700 transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Left: Report Info */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(report.severity)}`}>
                          {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                          {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {CATEGORY_LABELS[report.category as keyof typeof CATEGORY_LABELS]}
                        </span>
                      </div>

                      <p className="text-sm text-zinc-400 mb-2">
                        Submitted {new Date(report.submittedAt).toLocaleDateString()}
                      </p>

                      {report.payoutAmount > 0 && (
                        <p className="text-sm">
                          <span className="text-zinc-500">Payout: </span>
                          <span className="text-[#00ff88] font-semibold">
                            {report.payoutAmount.toLocaleString()} SUI
                          </span>
                          {report.payoutClaimed && (
                            <span className="ml-2 text-xs text-zinc-500">(Claimed)</span>
                          )}
                        </p>
                      )}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      {canClaim && (
                        <button
                          onClick={() => handleClaimPayout(report.id, report.payoutAmount)}
                          disabled={isClaimingPayout}
                          className="px-6 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {isClaimingPayout ? 'Claiming...' : `Claim ${report.payoutAmount} SUI`}
                        </button>
                      )}
                      <Link
                        href={`/reports/${report.id}`}
                        className="px-6 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors text-center whitespace-nowrap"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
