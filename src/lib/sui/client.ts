// Sui client configuration and utilities

import { getFullnodeUrl, SuiClient } from '@mysten/sui/client';
import { NETWORK } from '../constants';

// Create a shared Sui client instance
export const suiClient = new SuiClient({
  url: getFullnodeUrl(NETWORK),
});

// Helper to get current epoch
export async function getCurrentEpoch(): Promise<number> {
  const epoch = await suiClient.getLatestSuiSystemState();
  return Number(epoch.epoch);
}

// Helper to estimate gas for a transaction
export async function estimateGasCost(txBytes: Uint8Array): Promise<bigint> {
  try {
    const dryRun = await suiClient.dryRunTransactionBlock({
      transactionBlock: txBytes,
    });
    return BigInt(dryRun.effects.gasUsed.computationCost);
  } catch (error) {
    console.error('Failed to estimate gas:', error);
    return BigInt(0);
  }
}
