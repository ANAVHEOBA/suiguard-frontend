// React Query hooks for disclosure management

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import {
  buildRequestEarlyDisclosureTransaction,
  buildApproveEarlyDisclosureTransaction,
  buildPublishDisclosureTransaction,
} from '@/lib/sui/transactions';
import { fetchDisclosureData } from '@/lib/sui/disclosureQueries';

/**
 * Fetch disclosure data for a report
 */
export function useDisclosureData(reportId: string | null) {
  return useQuery({
    queryKey: ['disclosureData', reportId],
    queryFn: () => (reportId ? fetchDisclosureData(reportId) : null),
    enabled: !!reportId,
    refetchInterval: 60000, // Refetch every minute
  });
}

/**
 * Request early disclosure of a vulnerability
 */
export function useRequestEarlyDisclosure() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({
      programId,
      reportId,
    }: {
      programId: string;
      reportId: string;
    }) => {
      const tx = buildRequestEarlyDisclosureTransaction(programId, reportId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate disclosure data
      queryClient.invalidateQueries({
        queryKey: ['disclosureData', variables.reportId],
      });
      queryClient.invalidateQueries({
        queryKey: ['report', variables.reportId],
      });
    },
  });
}

/**
 * Approve early disclosure request
 */
export function useApproveEarlyDisclosure() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({
      programId,
      reportId,
      publicSealPolicy,
    }: {
      programId: string;
      reportId: string;
      publicSealPolicy: Uint8Array;
    }) => {
      const tx = buildApproveEarlyDisclosureTransaction(
        programId,
        reportId,
        publicSealPolicy
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate disclosure data
      queryClient.invalidateQueries({
        queryKey: ['disclosureData', variables.reportId],
      });
      queryClient.invalidateQueries({
        queryKey: ['report', variables.reportId],
      });
    },
  });
}

/**
 * Publish public disclosure
 */
export function usePublishDisclosure() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({
      reportId,
      publicSealPolicy,
    }: {
      reportId: string;
      publicSealPolicy: Uint8Array;
    }) => {
      const tx = buildPublishDisclosureTransaction(reportId, publicSealPolicy);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate disclosure data
      queryClient.invalidateQueries({
        queryKey: ['disclosureData', variables.reportId],
      });
      queryClient.invalidateQueries({
        queryKey: ['report', variables.reportId],
      });
    },
  });
}
