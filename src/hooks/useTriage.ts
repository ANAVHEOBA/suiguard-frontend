// React Query hooks for triage voting functionality

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import {
  buildCreateTriageVoteTransaction,
  buildCastVoteTransaction,
  buildFinalizeVoteTransaction,
} from '@/lib/sui/transactions';
import { fetchTriageVote, fetchReportTriageVotes } from '@/lib/sui/triageQueries';

/**
 * Fetch a single triage vote by ID
 */
export function useTriageVote(voteId: string | null) {
  return useQuery({
    queryKey: ['triageVote', voteId],
    queryFn: () => (voteId ? fetchTriageVote(voteId) : null),
    enabled: !!voteId,
    refetchInterval: 30000, // Refetch every 30 seconds to update vote counts
  });
}

/**
 * Fetch all triage votes for a specific report
 */
export function useReportTriageVotes(reportId: string | null) {
  return useQuery({
    queryKey: ['reportTriageVotes', reportId],
    queryFn: () => (reportId ? fetchReportTriageVotes(reportId) : []),
    enabled: !!reportId,
    refetchInterval: 30000,
  });
}

/**
 * Create a new triage vote for a report
 */
export function useCreateTriageVote() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({
      reportId,
      proposedSeverity,
      voteDurationDays,
    }: {
      reportId: string;
      proposedSeverity: number;
      voteDurationDays: number;
    }) => {
      const tx = buildCreateTriageVoteTransaction(
        reportId,
        proposedSeverity,
        voteDurationDays
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate report triage votes query
      queryClient.invalidateQueries({
        queryKey: ['reportTriageVotes', variables.reportId],
      });
      queryClient.invalidateQueries({
        queryKey: ['report', variables.reportId],
      });
    },
  });
}

/**
 * Cast a vote on an existing triage vote
 */
export function useCastVote() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({
      voteId,
      voteValue,
    }: {
      voteId: string;
      voteValue: number;
    }) => {
      const tx = buildCastVoteTransaction(voteId, voteValue);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate triage vote query to refresh vote counts
      queryClient.invalidateQueries({
        queryKey: ['triageVote', variables.voteId],
      });
    },
  });
}

/**
 * Finalize a triage vote after the deadline has passed
 */
export function useFinalizeVote() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ voteId }: { voteId: string }) => {
      const tx = buildFinalizeVoteTransaction(voteId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate triage vote query to show finalized status
      queryClient.invalidateQueries({
        queryKey: ['triageVote', variables.voteId],
      });
    },
  });
}
