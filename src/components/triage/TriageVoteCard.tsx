'use client';

import { useState } from 'react';
import { TriageVote } from '@/lib/sui/types';
import { VoteTimer } from './VoteTimer';
import {
  canVote,
  hasVoted,
  getVoteDistribution,
  getVotePercentage,
  getLeadingVote,
  getUserVote,
  hasVotingEnded,
} from '@/lib/sui/triageQueries';
import { useCastVote, useFinalizeVote } from '@/hooks/useTriage';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { SEVERITY, SEVERITY_LABELS } from '@/lib/constants';

interface TriageVoteCardProps {
  vote: TriageVote;
  reportSeverity: number;
}

export function TriageVoteCard({ vote, reportSeverity }: TriageVoteCardProps) {
  const account = useCurrentAccount();
  const { mutate: castVote, isPending: isCasting } = useCastVote();
  const { mutate: finalizeVote, isPending: isFinalizing } = useFinalizeVote();
  const [selectedVote, setSelectedVote] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const distribution = getVoteDistribution(vote);
  const leadingVote = getLeadingVote(vote);
  const userCanVote = account ? canVote(vote, account.address) : false;
  const userHasVoted = account ? hasVoted(vote, account.address) : false;
  const userVoteValue = account ? getUserVote(vote, account.address) : null;
  const votingEnded = hasVotingEnded(vote);

  const severityOptions = [
    { value: SEVERITY.CRITICAL, label: 'Critical', color: 'bg-red-500' },
    { value: SEVERITY.HIGH, label: 'High', color: 'bg-orange-500' },
    { value: SEVERITY.MEDIUM, label: 'Medium', color: 'bg-yellow-500' },
    { value: SEVERITY.LOW, label: 'Low', color: 'bg-blue-500' },
    { value: SEVERITY.INFORMATIONAL, label: 'Info', color: 'bg-zinc-500' },
  ];

  const handleCastVote = () => {
    if (selectedVote === null) {
      setError('Please select a severity level');
      return;
    }

    setError(null);
    castVote(
      { voteId: vote.id, voteValue: selectedVote },
      {
        onSuccess: () => {
          setSuccess(`Vote cast for ${SEVERITY_LABELS[selectedVote as keyof typeof SEVERITY_LABELS]}!`);
          setSelectedVote(null);
        },
        onError: (err) => {
          setError(err.message || 'Failed to cast vote');
        },
      }
    );
  };

  const handleFinalize = () => {
    setError(null);
    finalizeVote(
      { voteId: vote.id },
      {
        onSuccess: () => {
          setSuccess('Vote finalized successfully!');
        },
        onError: (err) => {
          setError(err.message || 'Failed to finalize vote');
        },
      }
    );
  };

  return (
    <div className="bg-purple-900/20 border border-purple-800 rounded-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-bold text-purple-400 mb-1">🗳️ Community Triage Vote</h3>
          <p className="text-sm text-zinc-400">
            Proposed severity: <span className="text-purple-300 font-semibold">
              {SEVERITY_LABELS[vote.proposedValue as keyof typeof SEVERITY_LABELS]}
            </span>
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Current report severity: <span className="text-zinc-400">
              {SEVERITY_LABELS[reportSeverity as keyof typeof SEVERITY_LABELS]}
            </span>
          </p>
        </div>
        <VoteTimer vote={vote} />
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-900/20 border border-red-800 rounded-lg p-3">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-3">
          <p className="text-[#00ff88] text-sm">{success}</p>
        </div>
      )}

      {/* Vote Distribution */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-white">Vote Distribution</h4>
          <span className="text-sm text-zinc-400">{vote.totalVotes} total votes</span>
        </div>

        <div className="space-y-2">
          {severityOptions.map((option) => {
            const count = distribution[option.value] || 0;
            const percentage = getVotePercentage(vote, option.value);
            const isLeading = leadingVote?.value === option.value;
            const isUserVote = userVoteValue === option.value;

            return (
              <div key={option.value} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${option.color}`}></span>
                    <span className="text-white">{option.label}</span>
                    {isUserVote && (
                      <span className="px-2 py-0.5 bg-purple-900/50 text-purple-300 text-xs rounded">
                        Your Vote
                      </span>
                    )}
                    {isLeading && vote.totalVotes > 0 && (
                      <span className="px-2 py-0.5 bg-[#00ff88]/20 text-[#00ff88] text-xs rounded">
                        Leading
                      </span>
                    )}
                  </div>
                  <span className="text-zinc-400">{count} ({percentage.toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full ${option.color} transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voting Actions */}
      {!votingEnded && userCanVote && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white">Cast Your Vote</h4>
          <div className="grid grid-cols-5 gap-2">
            {severityOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedVote(option.value)}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition-all ${
                  selectedVote === option.value
                    ? `${option.color} text-white border-2 border-white`
                    : `bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border-2 border-transparent`
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleCastVote}
            disabled={isCasting || selectedVote === null}
            className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCasting ? 'Casting Vote...' : 'Submit Vote'}
          </button>
        </div>
      )}

      {/* Already Voted Message */}
      {userHasVoted && !votingEnded && (
        <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4 text-center">
          <p className="text-blue-400 font-medium mb-1">✓ You've already voted</p>
          <p className="text-sm text-zinc-400">
            Your vote: {SEVERITY_LABELS[userVoteValue as keyof typeof SEVERITY_LABELS]}
          </p>
        </div>
      )}

      {/* Finalize Button */}
      {votingEnded && !vote.resolved && (
        <div className="bg-orange-900/20 border border-orange-800 rounded-lg p-4">
          <p className="text-orange-400 text-sm mb-3">
            Voting period has ended. Anyone can finalize this vote to apply the results.
          </p>
          <button
            onClick={handleFinalize}
            disabled={isFinalizing}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-medium hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            {isFinalizing ? 'Finalizing...' : 'Finalize Vote'}
          </button>
        </div>
      )}

      {/* Final Results */}
      {vote.resolved && (
        <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="text-4xl">✅</div>
            <div>
              <p className="text-[#00ff88] font-bold mb-1">Vote Finalized</p>
              <p className="text-sm text-zinc-400">
                Final severity: <span className="text-white font-semibold">
                  {vote.finalResult !== null
                    ? SEVERITY_LABELS[vote.finalResult as keyof typeof SEVERITY_LABELS]
                    : 'Unknown'}
                </span>
              </p>
              {leadingVote && (
                <p className="text-xs text-zinc-500 mt-1">
                  {leadingVote.count} out of {vote.totalVotes} voters agreed ({((leadingVote.count / vote.totalVotes) * 100).toFixed(0)}%)
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Connect Wallet Prompt */}
      {!account && !votingEnded && (
        <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-4 text-center">
          <p className="text-yellow-400 text-sm">Connect your wallet to participate in voting</p>
        </div>
      )}
    </div>
  );
}
