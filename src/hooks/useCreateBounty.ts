// Hook for creating bounty programs

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { buildCreateBountyTransaction } from '@/lib/sui/transactions';
import { uploadBountyDetails } from '@/lib/walrus/client';
import { CreateBountyParams, BountyProgramDetails } from '@/lib/sui/types';
import { useState } from 'react';

interface CreateBountyInput {
  // Basic Info
  name: string;
  description: string;

  // Walrus Details
  details: BountyProgramDetails;

  // Funding
  escrowAmount: number;

  // Severity Tier Payouts (in SUI)
  criticalAmount: number;
  highAmount: number;
  mediumAmount: number;
  lowAmount: number;
  informationalAmount: number;

  // Program Settings
  durationDays: number;
}

export function useCreateBounty() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState<string>('');

  const mutation = useMutation({
    mutationFn: async (input: CreateBountyInput) => {
      try {
        // Step 1: Upload details to Walrus
        setUploadProgress('Uploading program details to Walrus...');
        const walrusBlobId = await uploadBountyDetails(input.details);

        // Step 2: Build transaction
        setUploadProgress('Building transaction...');
        const params: CreateBountyParams = {
          name: input.name,
          description: input.description,
          escrowAmount: input.escrowAmount,
          criticalAmount: input.criticalAmount,
          highAmount: input.highAmount,
          mediumAmount: input.mediumAmount,
          lowAmount: input.lowAmount,
          informationalAmount: input.informationalAmount,
          walrusBlobId,
          durationDays: input.durationDays,
        };

        const tx = buildCreateBountyTransaction(params);

        // Step 3: Sign and execute transaction
        setUploadProgress('Waiting for wallet signature...');

        // Set gas budget to ensure transaction can execute
        tx.setGasBudget(100000000); // 0.1 SUI for gas

        console.log('Calling signAndExecute...');

        const result = await signAndExecute(
          {
            transaction: tx,
          },
          {
            onSuccess: (result) => {
              console.log('Transaction successful:', result);
            },
          }
        );

        setUploadProgress('Transaction confirmed!');
        return result;
      } catch (error: any) {
        setUploadProgress('');
        console.error('Error in mutation:', error);
        console.error('Error message:', error?.message);
        console.error('Error details:', error?.cause || error?.error);
        throw error;
      }
    },
    onSuccess: (result) => {
      // Invalidate bounty programs query to refetch data
      queryClient.invalidateQueries({ queryKey: ['bountyPrograms'] });

      console.log('Bounty program created successfully:', result.digest);

      setUploadProgress('');
    },
    onError: (error: any) => {
      console.error('Failed to create bounty:', error);
      console.error('Error details:', {
        message: error?.message,
        cause: error?.cause,
        error: error?.error,
        stack: error?.stack,
      });
      setUploadProgress('');
    },
  });

  return {
    ...mutation,
    uploadProgress,
  };
}
