// React Query hooks for bounty programs

import { useQuery } from '@tanstack/react-query';
import {
  fetchBountyPrograms,
  fetchBountyProgram,
  fetchBountyProgramDetails,
  fetchBountyStats,
  type BountyProgram,
} from '@/lib/sui/queries';
import { type BountyProgramDetails } from '@/lib/sui/types';

/**
 * Hook to fetch all bounty programs
 */
export function useBountyPrograms() {
  return useQuery<BountyProgram[], Error>({
    queryKey: ['bountyPrograms'],
    queryFn: fetchBountyPrograms,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute
  });
}

/**
 * Hook to fetch a single bounty program by ID
 */
export function useBountyProgram(programId: string | undefined) {
  return useQuery<BountyProgram | null, Error>({
    queryKey: ['bountyProgram', programId],
    queryFn: () => programId ? fetchBountyProgram(programId) : Promise.resolve(null),
    enabled: !!programId,
    staleTime: 30000,
  });
}

/**
 * Hook to fetch bounty program details from Walrus
 */
export function useBountyProgramDetails(walrusBlobId: Uint8Array | undefined) {
  return useQuery<BountyProgramDetails, Error>({
    queryKey: ['bountyProgramDetails', walrusBlobId ? Array.from(walrusBlobId) : null],
    queryFn: () => {
      if (!walrusBlobId) throw new Error('No Walrus blob ID provided');
      return fetchBountyProgramDetails(walrusBlobId);
    },
    enabled: !!walrusBlobId,
    staleTime: 300000, // 5 minutes (Walrus data doesn't change)
  });
}

/**
 * Hook to fetch bounty platform statistics
 */
export function useBountyStats() {
  return useQuery({
    queryKey: ['bountyStats'],
    queryFn: fetchBountyStats,
    staleTime: 60000, // 1 minute
    refetchInterval: 120000, // Refetch every 2 minutes
  });
}
