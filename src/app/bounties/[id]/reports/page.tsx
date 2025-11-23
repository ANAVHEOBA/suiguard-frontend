'use client';

import { use, useState } from 'react';
import { useBountyProgram } from '@/hooks/useBountyPrograms';
import { useProgramReports } from '@/hooks/useReports';
import Link from 'next/link';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { SEVERITY_LABELS, CATEGORY_LABELS, REPORT_STATUS_LABELS } from '@/lib/constants';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ProgramReportsPage({ params }: PageProps) {
  const { id: programId } = use(params);
  const account = useCurrentAccount();
  const { data: program, isLoading: programLoading } = useBountyProgram(programId);
  const { data: reports, isLoading: reportsLoading, error: reportsError } = useProgramReports(programId);

  const [statusFilter, setStatusFilter] = useState<number | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<number | 'all'>('all');

  const isOwner = account?.address === program?.owner;

  // Filter reports
  const filteredReports = reports?.filter(report => {
    if (statusFilter !== 'all' && report.status !== statusFilter) return false;
    if (severityFilter !== 'all' && report.severity !== severityFilter) return false;
    return true;
  });

  if (!account) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-6 text-center">
            <p className="text-yellow-400 font-medium mb-2">Wallet Not Connected</p>
            <p className="text-zinc-400 text-sm">Please connect your wallet to view reports</p>
          </div>
        </div>
      </div>
    );
  }

  if (programLoading) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-zinc-800 rounded w-1/3"></div>
            <div className="h-64 bg-zinc-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!program || !isOwner) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">
              {!program ? 'Program Not Found' : 'Unauthorized'}
            </p>
            <p className="text-zinc-400 text-sm mb-4">
              {!program ? 'This bounty program does not exist' : 'Only the program owner can view reports'}
            </p>
            <Link href="/bounties" className="text-[#00ff88] hover:text-[#00cc6a]">
              ← Back to Programs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <Link
          href={`/bounties/${programId}`}
          className="inline-flex items-center text-[#00ff88] hover:text-[#00cc6a] mb-6 transition-colors"
        >
          ← Back to Program
        </Link>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">Bug Reports</h1>
          <p className="text-zinc-400">{program.name}</p>
        </div>

        {/* Filters */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00ff88] transition-colors"
              >
                <option value="all">All Statuses</option>
                <option value={0}>Submitted</option>
                <option value={1}>Under Review</option>
                <option value={2}>Accepted</option>
                <option value={3}>Rejected</option>
                <option value={4}>Duplicate</option>
                <option value={5}>Withdrawn</option>
                <option value={6}>Paid</option>
              </select>
            </div>

            {/* Severity Filter */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Filter by Severity
              </label>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00ff88] transition-colors"
              >
                <option value="all">All Severities</option>
                <option value={0}>Critical</option>
                <option value={1}>High</option>
                <option value={2}>Medium</option>
                <option value={3}>Low</option>
                <option value={4}>Informational</option>
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-zinc-500">
            Showing {filteredReports?.length || 0} of {reports?.length || 0} reports
          </div>
        </div>

        {/* Loading State */}
        {reportsLoading && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00ff88] mx-auto mb-4"></div>
            <p className="text-zinc-400">Loading reports...</p>
          </div>
        )}

        {/* Error State */}
        {reportsError && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Failed to load reports</p>
            <p className="text-red-500 text-sm">{reportsError.message}</p>
          </div>
        )}

        {/* Empty State */}
        {!reportsLoading && !reportsError && filteredReports?.length === 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-bold text-white mb-2">No Reports Yet</h3>
            <p className="text-zinc-400 mb-6">
              {statusFilter === 'all' && severityFilter === 'all'
                ? 'No bug reports have been submitted to this program yet'
                : 'No reports match the current filters'}
            </p>
          </div>
        )}

        {/* Reports List */}
        {!reportsLoading && !reportsError && filteredReports && filteredReports.length > 0 && (
          <div className="space-y-4">
            {filteredReports.map((report) => {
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

              return (
                <Link
                  key={report.id}
                  href={`/reports/${report.id}`}
                  className="block bg-zinc-900 border border-zinc-800 rounded-lg p-6 hover:border-[#00ff88]/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(report.severity)}`}>
                          {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                          {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500">
                        Category: {CATEGORY_LABELS[report.category as keyof typeof CATEGORY_LABELS]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-zinc-500 mb-1">Submitted</p>
                      <p className="text-sm text-zinc-400">
                        {new Date(report.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                    <div className="text-sm">
                      <span className="text-zinc-500">Researcher: </span>
                      <span className="text-zinc-300 font-mono">
                        {report.researcher.slice(0, 6)}...{report.researcher.slice(-4)}
                      </span>
                    </div>
                    {report.payoutAmount > 0 && (
                      <div className="text-sm">
                        <span className="text-zinc-500">Payout: </span>
                        <span className="text-[#00ff88] font-semibold">
                          {report.payoutAmount.toLocaleString()} SUI
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
