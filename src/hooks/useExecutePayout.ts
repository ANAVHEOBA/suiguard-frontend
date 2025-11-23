// React Query hook for executing bug report payouts
// Must be called by program owner after accepting a report
// This transfers funds from program escrow to the report's payout balance

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { buildExecutePayoutTransaction } from '@/lib/sui/transactions';

interface ExecutePayoutParams {
  programId: string;
  reportId: string;
}

export function useExecutePayout() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ programId, reportId }: ExecutePayoutParams) => {
      // Build the transaction using our transaction builder
      const tx = buildExecutePayoutTransaction(programId, reportId);

      // Sign and execute the transaction
      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['report', variables.reportId] });
      queryClient.invalidateQueries({ queryKey: ['programReports', variables.programId] });
      queryClient.invalidateQueries({ queryKey: ['bountyProgram', variables.programId] });
    },
  });
}
