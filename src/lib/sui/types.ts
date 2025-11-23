// TypeScript types for SuiGuard smart contract data structures

export interface BountyProgram {
  id: string;
  project_owner: string;
  name: string;
  description: string;
  total_escrow: string; // Balance as string
  reserved_payouts: string;
  severity_tiers: SeverityTiers;
  walrus_blob_id: number[];
  active: boolean;
  created_at: string;
  expires_at: string;
  total_reports_submitted: string;
  total_reports_resolved: string;
  total_payouts_made: string;
}

export interface SeverityTiers {
  0: string; // Critical amount in MIST
  1: string; // High amount
  2: string; // Medium amount
  3: string; // Low amount
  4: string; // Informational amount
}

export interface ProgramRegistry {
  id: string;
  programs: any; // Table structure
  total_programs: string;
  active_programs: string;
}

export interface CreateBountyParams {
  name: string;
  description: string;
  escrowAmount: number; // in SUI
  criticalAmount: number; // in SUI
  highAmount: number; // in SUI
  mediumAmount: number; // in SUI
  lowAmount: number; // in SUI
  informationalAmount: number; // in SUI
  walrusBlobId: Uint8Array;
  durationDays: number;
}

export interface BountyProgramDetails {
  // Extended details stored on Walrus
  projectName: string;
  website?: string;
  documentation?: string;
  contactEmail?: string;
  githubRepo?: string;
  scope: string[];
  outOfScope: string[];
  rules: string[];
  kycRequired: boolean;
  rewardsInfo: string;
}

export interface BugReport {
  id: string;
  program_id: string;
  researcher: string;
  severity: number;
  category: number;
  walrus_blob_id: number[];
  seal_policy_id: number[] | null;
  affected_targets: number[][];
  vulnerability_hash: number[];
  submission_fee: string; // Balance
  status: number;
  submitted_at: string;
  updated_at: string;
  duplicate_of: string | null;
  attestation_id: string | null;
}

export interface TransactionResult {
  digest: string;
  effects: any;
  events?: any[];
  objectChanges?: any[];
}

export interface TriageVote {
  id: string;
  reportId: string;
  voteType: number; // 0: Severity, 1: Duplicate
  proposedValue: number; // Proposed severity level or duplicate report ID
  votes: Map<string, number>; // voter address -> vote value
  totalVotes: number;
  createdAt: number;
  deadline: number;
  resolved: boolean;
  finalResult: number | null;
  creator: string;
}

export interface VoteCast {
  voter: string;
  voteValue: number;
  timestamp: number;
}

export interface VoteDistribution {
  [severity: number]: number; // severity level -> count of votes
}

export interface DisclosureData {
  reportId: string;
  submittedAt: number;
  disclosureDeadline: number;
  earlyDisclosureRequested: boolean;
  earlyDisclosureApproved: boolean;
  isPubliclyDisclosed: boolean;
  publicSealPolicy: Uint8Array | null;
  disclosedAt: number | null;
}

export interface DisclosureTimeline {
  submitted: Date;
  deadline: Date;
  disclosed: Date | null;
  daysRemaining: number;
  isOverdue: boolean;
  canRequestEarly: boolean;
  earlyRequested: boolean;
  earlyApproved: boolean;
}
