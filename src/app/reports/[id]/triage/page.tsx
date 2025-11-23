'use client';

import { use, useState } from 'react';
import { useReport } from '@/hooks/useReports';
import { useBountyProgram } from '@/hooks/useBountyPrograms';
import { useReportTriageVotes, useCreateTriageVote } from '@/hooks/useTriage';
import { useCurrentAccount } from '@mysten/dapp-kit';
import Link from 'next/link';
import { TriageVoteCard } from '@/components/triage/TriageVoteCard';
import { SEVERITY, SEVERITY_LABELS, DEFAULT_VOTE_DURATION_DAYS, MIN_VOTE_DURATION_DAYS, MAX_VOTE_DURATION_DAYS } from '@/lib/constants';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function TriagePage({ params }: PageProps) {
  const { id: reportId } = use(params);
  const account = useCurrentAccount();
  const { data: report, isLoading: reportLoading } = useReport(reportId);
  const { data: program } = useBountyProgram(report?.programId);
  const { data: triageVotes, isLoading: votesLoading } = useReportTriageVotes(reportId);
  const { mutate: createVote, isPending: isCreating } = useCreateTriageVote();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [proposedSeverity, setProposedSeverity] = useState<number>(SEVERITY.CRITICAL);
  const [voteDuration, setVoteDuration] = useState<number>(DEFAULT_VOTE_DURATION_DAYS);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreateVote = () => {
    if (!report) return;

    setError(null);
    createVote(
      {
        reportId: report.id,
        proposedSeverity,
        voteDurationDays: voteDuration,
      },
      {
        onSuccess: () => {
          setSuccess('Triage vote created successfully!');
          setShowCreateModal(false);
        },
        onError: (err) => {
          setError(err.message || 'Failed to create triage vote');
        },
      }
    );
  };

  const severityOptions = [
    { value: SEVERITY.CRITICAL, label: 'Critical', color: 'text-red-400' },
    { value: SEVERITY.HIGH, label: 'High', color: 'text-orange-400' },
    { value: SEVERITY.MEDIUM, label: 'Medium', color: 'text-yellow-400' },
    { value: SEVERITY.LOW, label: 'Low', color: 'text-blue-400' },
    { value: SEVERITY.INFORMATIONAL, label: 'Informational', color: 'text-zinc-400' },
  ];

  if (!account) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-6 text-center">
            <p className="text-yellow-400 font-medium mb-2">Wallet Not Connected</p>
            <p className="text-zinc-400 text-sm">Please connect your wallet to view triage votes</p>
          </div>
        </div>
      </div>
    );
  }

  if (reportLoading) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-zinc-800 rounded w-1/3"></div>
            <div className="h-64 bg-zinc-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Report Not Found</p>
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
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <Link
          href={`/reports/${reportId}`}
          className="inline-flex items-center text-[#00ff88] hover:text-[#00cc6a] mb-6 transition-colors"
        >
          ← Back to Report
        </Link>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">Community Triage Voting</h1>
          <p className="text-zinc-400">
            Report for <span className="text-[#00ff88]">{program?.name || 'Unknown Program'}</span>
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-4 mb-6">
            <p className="text-[#00ff88] text-sm">{success}</p>
          </div>
        )}

        {/* Triage Votes List */}
        {votesLoading ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-zinc-400">Loading triage votes...</p>
          </div>
        ) : triageVotes && triageVotes.length > 0 ? (
          <div className="space-y-6">
            {triageVotes.map((vote) => (
              <TriageVoteCard key={vote.id} vote={vote} reportSeverity={report.severity} />
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center mb-6">
            <div className="text-6xl mb-4">🗳️</div>
            <h3 className="text-xl font-bold text-white mb-2">No Triage Votes Yet</h3>
            <p className="text-zinc-400 mb-6">
              Community voting allows security researchers to validate the severity of this report
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
            >
              Start Community Vote
            </button>
          </div>
        )}

        {/* Create Vote Button (if votes exist) */}
        {triageVotes && triageVotes.length > 0 && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-full mt-6 px-6 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors"
          >
            + Create Another Vote
          </button>
        )}

        {/* Create Vote Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-white mb-4">Create Triage Vote</h3>
              <p className="text-zinc-400 text-sm mb-6">
                Start a community vote to determine the correct severity level for this report
              </p>

              <div className="space-y-4 mb-6">
                {/* Proposed Severity */}
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Proposed Severity *
                  </label>
                  <select
                    value={proposedSeverity}
                    onChange={(e) => setProposedSeverity(Number(e.target.value))}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                  >
                    {severityOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-zinc-500 mt-1">
                    Current report severity: {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}
                  </p>
                </div>

                {/* Vote Duration */}
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Voting Duration (days) *
                  </label>
                  <input
                    type="number"
                    min={MIN_VOTE_DURATION_DAYS}
                    max={MAX_VOTE_DURATION_DAYS}
                    value={voteDuration}
                    onChange={(e) => setVoteDuration(Number(e.target.value))}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                  />
                  <p className="text-xs text-zinc-500 mt-1">
                    Between {MIN_VOTE_DURATION_DAYS} and {MAX_VOTE_DURATION_DAYS} days
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCreateVote}
                  disabled={isCreating}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Create Vote'}
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
