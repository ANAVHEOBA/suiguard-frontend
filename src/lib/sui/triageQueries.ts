// Query functions for fetching triage votes from Sui blockchain

import { SuiClient } from '@mysten/sui/client';
import { TriageVote, VoteDistribution } from './types';
import { NETWORK } from '../constants';

// Initialize Sui client using network from constants
const suiClient = new SuiClient({
  url: NETWORK === 'testnet'
    ? 'https://fullnode.testnet.sui.io:443'
    : 'https://fullnode.devnet.sui.io:443'
});

/**
 * Fetch a single triage vote by ID
 */
export async function fetchTriageVote(voteId: string): Promise<TriageVote | null> {
  try {
    const voteObject = await suiClient.getObject({
      id: voteId,
      options: {
        showContent: true,
        showType: true,
      },
    });

    if (!voteObject.data?.content || voteObject.data.content.dataType !== 'moveObject') {
      return null;
    }

    const fields = (voteObject.data.content as any).fields;

    // Parse votes from the VecMap structure
    const votes = new Map<string, number>();
    if (fields.votes && fields.votes.contents) {
      for (const entry of fields.votes.contents) {
        const voter = entry.key;
        const voteValue = Number(entry.value);
        votes.set(voter, voteValue);
      }
    }

    return {
      id: voteId,
      reportId: fields.report_id,
      voteType: Number(fields.vote_type),
      proposedValue: Number(fields.proposed_value || 0),
      votes,
      totalVotes: Number(fields.total_votes),
      createdAt: Number(fields.created_at),
      deadline: Number(fields.deadline),
      resolved: fields.resolved === true,
      finalResult: fields.final_result ? Number(fields.final_result) : null,
      creator: fields.creator,
    };
  } catch (error) {
    console.error('Error fetching triage vote:', error);
    return null;
  }
}

/**
 * Fetch all triage votes for a specific report
 * Note: In production, you'd want to use event subscriptions or an indexer
 */
export async function fetchReportTriageVotes(reportId: string): Promise<TriageVote[]> {
  try {
    // This is a simplified approach
    // In production, subscribe to TriageVoteCreated events filtered by report_id
    // Or query the TriageRegistry's dynamic fields

    console.log('Fetching triage votes for report:', reportId);

    // For now, return empty array
    // This would be implemented with event subscriptions or indexer service
    return [];
  } catch (error) {
    console.error('Error fetching report triage votes:', error);
    return [];
  }
}

/**
 * Check if a user can vote on a triage vote
 */
export function canVote(vote: TriageVote, userAddress: string): boolean {
  const now = Date.now();
  return (
    !vote.resolved &&
    vote.deadline > now &&
    !vote.votes.has(userAddress)
  );
}

/**
 * Check if a user has already voted
 */
export function hasVoted(vote: TriageVote, userAddress: string): boolean {
  return vote.votes.has(userAddress);
}

/**
 * Get the vote distribution (how many votes for each severity level)
 */
export function getVoteDistribution(vote: TriageVote): VoteDistribution {
  const distribution: VoteDistribution = {};

  vote.votes.forEach((voteValue) => {
    distribution[voteValue] = (distribution[voteValue] || 0) + 1;
  });

  return distribution;
}

/**
 * Get the leading vote value (most votes)
 */
export function getLeadingVote(vote: TriageVote): { value: number; count: number } | null {
  const distribution = getVoteDistribution(vote);

  let leadingValue: number | null = null;
  let leadingCount = 0;

  Object.entries(distribution).forEach(([value, count]) => {
    if (count > leadingCount) {
      leadingValue = Number(value);
      leadingCount = count;
    }
  });

  if (leadingValue === null) {
    return null;
  }

  return { value: leadingValue, count: leadingCount };
}

/**
 * Calculate percentage of votes for a specific value
 */
export function getVotePercentage(vote: TriageVote, voteValue: number): number {
  if (vote.totalVotes === 0) return 0;

  const distribution = getVoteDistribution(vote);
  const count = distribution[voteValue] || 0;

  return (count / vote.totalVotes) * 100;
}

/**
 * Check if voting has ended
 */
export function hasVotingEnded(vote: TriageVote): boolean {
  return vote.resolved || Date.now() > vote.deadline;
}

/**
 * Get time remaining until deadline
 */
export function getTimeRemaining(vote: TriageVote): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
} {
  const now = Date.now();
  const total = Math.max(0, vote.deadline - now);

  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return { days, hours, minutes, seconds, total };
}

/**
 * Format deadline as human-readable string
 */
export function formatDeadline(deadline: number): string {
  const date = new Date(deadline);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get user's vote value if they have voted
 */
export function getUserVote(vote: TriageVote, userAddress: string): number | null {
  return vote.votes.get(userAddress) ?? null;
}
