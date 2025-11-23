// SuiGuard Researcher Profile Hooks

import { useCurrentAccount, useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { buildCreateProfileTransaction } from '@/lib/reputation/profileTransactions';
import { PACKAGE_ID } from '@/lib/constants';

export interface ResearcherProfile {
  id: string;
  researcher: string;
  reputation_score: number;
  tier: number;
  critical_bugs: number;
  high_bugs: number;
  medium_bugs: number;
  low_bugs: number;
  total_bugs: number;
  total_earnings: number;
  created_at: number;
  last_updated: number;
}

/**
 * Hook to fetch the current user's researcher profile
 */
export function useProfile() {
  const account = useCurrentAccount();
  const suiClient = useSuiClient();

  return useQuery({
    queryKey: ['profile', account?.address],
    queryFn: async () => {
      if (!account?.address) {
        return null;
      }

      // Query owned objects to find the ResearcherProfile
      const ownedObjects = await suiClient.getOwnedObjects({
        owner: account.address,
        filter: {
          StructType: `${PACKAGE_ID}::reputation_types::ResearcherProfile`,
        },
        options: {
          showContent: true,
        },
      });

      if (!ownedObjects.data || ownedObjects.data.length === 0) {
        return null;
      }

      // Get the first profile (users should only have one)
      const profileData = ownedObjects.data[0];
      if (!profileData.data?.content || !('fields' in profileData.data.content)) {
        return null;
      }

      const fields = profileData.data.content.fields as any;

      return {
        id: fields.id.id,
        researcher: fields.researcher,
        reputation_score: Number(fields.reputation_score),
        tier: Number(fields.tier),
        critical_bugs: Number(fields.critical_bugs),
        high_bugs: Number(fields.high_bugs),
        medium_bugs: Number(fields.medium_bugs),
        low_bugs: Number(fields.low_bugs),
        total_bugs: Number(fields.total_bugs),
        total_earnings: Number(fields.total_earnings),
        created_at: Number(fields.created_at),
        last_updated: Number(fields.last_updated),
      } as ResearcherProfile;
    },
    enabled: !!account?.address,
    refetchOnMount: true,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook to create a new researcher profile
 */
export function useCreateProfile() {
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();
  const account = useCurrentAccount();

  return useMutation({
    mutationFn: async () => {
      const tx = await buildCreateProfileTransaction();

      return new Promise<void>((resolve, reject) => {
        signAndExecute(
          {
            transaction: tx,
          },
          {
            onSuccess: (result) => {
              console.log('Profile created successfully:', result);
              resolve();
            },
            onError: (error) => {
              console.error('Error creating profile:', error);
              reject(error);
            },
          }
        );
      });
    },
    onSuccess: () => {
      // Invalidate profile query to refetch
      queryClient.invalidateQueries({ queryKey: ['profile', account?.address] });
    },
  });
}
