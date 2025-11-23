// React Query hook for claiming bug report payouts

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID } from '@/lib/constants';

interface ClaimPayoutParams {
  reportId: string;
}

export function useClaimPayout() {
  const queryClient = useQueryClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMutation({
    mutationFn: async ({ reportId }: ClaimPayoutParams) => {
      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::payout_api::claim_payout`,
        arguments: [
          tx.object(reportId),
        ],
      });

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate report query to refresh payout status
      queryClient.invalidateQueries({ queryKey: ['report', variables.reportId] });
      queryClient.invalidateQueries({ queryKey: ['researcherReports'] });
    },
  });
}
