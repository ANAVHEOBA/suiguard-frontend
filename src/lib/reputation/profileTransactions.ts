// SuiGuard Researcher Profile Transaction Builders
// Build transactions for profile operations

import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID } from '../constants';

/**
 * Build a transaction to create a new researcher profile
 */
export async function buildCreateProfileTransaction(): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${PACKAGE_ID}::reputation_api::create_profile`,
    arguments: [],
  });

  return tx;
}

/**
 * Build a transaction to mint an achievement badge
 */
export async function buildMintAchievementTransaction(
  profileId: string,
  achievementType: number
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${PACKAGE_ID}::reputation_api::mint_achievement`,
    arguments: [
      tx.object(profileId),
      tx.pure.u8(achievementType),
    ],
  });

  return tx;
}
