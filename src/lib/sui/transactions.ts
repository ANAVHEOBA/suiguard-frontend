// Transaction builders for SuiGuard smart contract interactions

import { Transaction } from '@mysten/sui/transactions';
import { MODULES, SHARED_OBJECTS, toMIST } from '../constants';
import { CreateBountyParams } from './types';

/**
 * Build transaction to create a new bounty program
 * @param params - Bounty creation parameters
 * @returns Transaction block ready to sign
 */
export function buildCreateBountyTransaction(
  params: CreateBountyParams
): Transaction {
  const tx = new Transaction();

  console.log('Building bounty transaction with params:', {
    name: params.name,
    description: params.description,
    escrowAmount: params.escrowAmount,
    walrusBlobIdLength: params.walrusBlobId.length,
    durationDays: params.durationDays,
  });

  // Convert SUI amounts to MIST (smallest unit)
  const escrowMist = toMIST(params.escrowAmount);
  const criticalMist = toMIST(params.criticalAmount);
  const highMist = toMIST(params.highAmount);
  const mediumMist = toMIST(params.mediumAmount);
  const lowMist = toMIST(params.lowAmount);
  const infoMist = toMIST(params.informationalAmount);

  // Split coins from gas for escrow funding
  const [escrowCoin] = tx.splitCoins(tx.gas, [escrowMist]);

  // Convert string parameters to Uint8Array for Move
  const nameBytes = new TextEncoder().encode(params.name);
  const descriptionBytes = new TextEncoder().encode(params.description);

  console.log('Encoded bytes:', {
    nameLength: nameBytes.length,
    descriptionLength: descriptionBytes.length,
    walrusBlobIdLength: params.walrusBlobId.length,
  });

  console.log('MIST amounts:', {
    escrowMist: escrowMist.toString(),
    criticalMist: criticalMist.toString(),
    highMist: highMist.toString(),
    mediumMist: mediumMist.toString(),
    lowMist: lowMist.toString(),
    infoMist: infoMist.toString(),
  });

  try {
    // Call create_bounty_program entry function
    tx.moveCall({
      target: `${MODULES.BOUNTY_API}::create_bounty_program`,
      arguments: [
        tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY), // registry
        tx.pure.vector('u8', Array.from(nameBytes)), // name
        tx.pure.vector('u8', Array.from(descriptionBytes)), // description
        escrowCoin, // escrow
        tx.pure.u64(criticalMist), // critical_amount
        tx.pure.u64(highMist), // high_amount
        tx.pure.u64(mediumMist), // medium_amount
        tx.pure.u64(lowMist), // low_amount
        tx.pure.u64(infoMist), // informational_amount
        tx.pure.vector('u8', Array.from(params.walrusBlobId)), // walrus_blob_id
        tx.pure.u64(params.durationDays), // duration_days
      ],
    });

    console.log('Transaction built successfully');
    return tx;
  } catch (error) {
    console.error('Error building transaction:', error);
    throw error;
  }
}

/**
 * Build transaction to add funds to existing bounty program
 * @param programId - Object ID of the bounty program
 * @param additionalFunds - Amount in SUI to add
 * @returns Transaction block
 */
export function buildFundBountyTransaction(
  programId: string,
  additionalFunds: number
): Transaction {
  const tx = new Transaction();

  const fundsMist = toMIST(additionalFunds);
  const [fundsCoin] = tx.splitCoins(tx.gas, [fundsMist]);

  tx.moveCall({
    target: `${MODULES.BOUNTY_API}::fund_bounty_program`,
    arguments: [
      tx.object(programId),
      fundsCoin,
    ],
  });

  return tx;
}

/**
 * Build transaction to update severity tier payouts
 * @param programId - Object ID of the bounty program
 * @param tiers - New payout amounts in SUI for each tier
 * @returns Transaction block
 */
export function buildUpdateSeverityTiersTransaction(
  programId: string,
  tiers: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
  }
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.BOUNTY_API}::update_severity_tiers`,
    arguments: [
      tx.object(programId),
      tx.pure.u64(toMIST(tiers.critical)),
      tx.pure.u64(toMIST(tiers.high)),
      tx.pure.u64(toMIST(tiers.medium)),
      tx.pure.u64(toMIST(tiers.low)),
      tx.pure.u64(toMIST(tiers.informational)),
    ],
  });

  return tx;
}

/**
 * Build transaction to pause a bounty program
 * @param programId - Object ID of the bounty program
 * @returns Transaction block
 */
export function buildPauseProgramTransaction(programId: string): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.BOUNTY_API}::pause_program`,
    arguments: [
      tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
      tx.object(programId),
    ],
  });

  return tx;
}

/**
 * Build transaction to resume a paused bounty program
 * @param programId - Object ID of the bounty program
 * @returns Transaction block
 */
export function buildResumeProgramTransaction(programId: string): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.BOUNTY_API}::resume_program`,
    arguments: [
      tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
      tx.object(programId),
    ],
  });

  return tx;
}

/**
 * Build transaction to update program details (Walrus blob ID)
 * @param programId - Object ID of the bounty program
 * @param newBlobId - New Walrus blob ID
 * @returns Transaction block
 */
export function buildUpdateProgramDetailsTransaction(
  programId: string,
  newBlobId: Uint8Array
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.BOUNTY_API}::update_program_details`,
    arguments: [
      tx.object(programId),
      tx.pure.vector('u8', Array.from(newBlobId)),
    ],
  });

  return tx;
}

/**
 * Build transaction to execute payout for an accepted report
 * This transfers funds from the bounty program's escrow to the report's payout balance
 * Must be called by program owner after accepting a report
 * @param programId - Object ID of the bounty program
 * @param reportId - Object ID of the bug report
 * @returns Transaction block
 */
export function buildExecutePayoutTransaction(
  programId: string,
  reportId: string
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.PAYOUT_API}::execute_payout`,
    arguments: [
      tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
      tx.object(programId),
      tx.object(reportId),
      tx.object('0x6'), // SUI_CLOCK
    ],
  });

  return tx;
}

/**
 * Build transaction to create a triage vote for a bug report
 * This allows the community to vote on the severity of a report
 * @param reportId - Object ID of the bug report
 * @param proposedSeverity - The proposed severity level (0-4)
 * @param voteDurationDays - How many days the vote should last (1-14)
 * @returns Transaction block
 */
export function buildCreateTriageVoteTransaction(
  reportId: string,
  proposedSeverity: number,
  voteDurationDays: number
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.TRIAGE_API}::create_triage_vote`,
    arguments: [
      tx.object(SHARED_OBJECTS.TRIAGE_REGISTRY),
      tx.object(reportId),
      tx.pure.u8(proposedSeverity),
      tx.pure.u64(voteDurationDays),
      tx.object('0x6'), // SUI_CLOCK
    ],
  });

  return tx;
}

/**
 * Build transaction to cast a vote on a triage vote
 * @param voteId - Object ID of the triage vote
 * @param voteValue - The severity level you're voting for (0-4)
 * @returns Transaction block
 */
export function buildCastVoteTransaction(
  voteId: string,
  voteValue: number
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.TRIAGE_API}::cast_vote`,
    arguments: [
      tx.object(SHARED_OBJECTS.TRIAGE_REGISTRY),
      tx.object(voteId),
      tx.pure.u8(voteValue),
      tx.object('0x6'), // SUI_CLOCK
    ],
  });

  return tx;
}

/**
 * Build transaction to finalize a triage vote
 * This concludes the voting and applies the result
 * Anyone can call this after the deadline has passed
 * @param voteId - Object ID of the triage vote
 * @returns Transaction block
 */
export function buildFinalizeVoteTransaction(voteId: string): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.TRIAGE_API}::finalize_vote`,
    arguments: [
      tx.object(SHARED_OBJECTS.TRIAGE_REGISTRY),
      tx.object(voteId),
      tx.object('0x6'), // SUI_CLOCK
    ],
  });

  return tx;
}

/**
 * Build transaction to request early disclosure of a vulnerability
 * Researcher requests permission to disclose before the 90-day deadline
 * @param programId - Object ID of the bounty program
 * @param reportId - Object ID of the bug report
 * @returns Transaction block
 */
export function buildRequestEarlyDisclosureTransaction(
  programId: string,
  reportId: string
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.DISCLOSURE_API}::request_early_disclosure`,
    arguments: [
      tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
      tx.object(programId),
      tx.object(reportId),
      tx.object('0x6'), // SUI_CLOCK
    ],
  });

  return tx;
}

/**
 * Build transaction to approve early disclosure request
 * Project owner approves researcher's request to disclose early
 * @param programId - Object ID of the bounty program
 * @param reportId - Object ID of the bug report
 * @param publicSealPolicy - Seal policy ID for public disclosure
 * @returns Transaction block
 */
export function buildApproveEarlyDisclosureTransaction(
  programId: string,
  reportId: string,
  publicSealPolicy: Uint8Array
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.DISCLOSURE_API}::approve_early_disclosure`,
    arguments: [
      tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
      tx.object(programId),
      tx.object(reportId),
      tx.pure.vector('u8', Array.from(publicSealPolicy)),
    ],
  });

  return tx;
}

/**
 * Build transaction to publish public disclosure
 * Makes the vulnerability details publicly available
 * Can be called by anyone after deadline or after early approval
 * @param reportId - Object ID of the bug report
 * @param publicSealPolicy - Seal policy ID for public disclosure
 * @returns Transaction block
 */
export function buildPublishDisclosureTransaction(
  reportId: string,
  publicSealPolicy: Uint8Array
): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `${MODULES.DISCLOSURE_API}::publish_disclosure`,
    arguments: [
      tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
      tx.object(reportId),
      tx.pure.vector('u8', Array.from(publicSealPolicy)),
      tx.object('0x6'), // SUI_CLOCK
    ],
  });

  return tx;
}
