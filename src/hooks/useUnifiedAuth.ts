// Unified Authentication Hook
// Provides a single interface for both wallet and zkLogin authentication

'use client';

import { useCurrentAccount } from '@mysten/dapp-kit';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useZkLogin } from './useZkLogin';
import { Transaction } from '@mysten/sui/transactions';

export type AuthMethod = 'wallet' | 'zklogin' | null;

export interface UnifiedAuthState {
  // Auth state
  isAuthenticated: boolean;
  address: string | null;
  authMethod: AuthMethod;
  isLoading: boolean;

  // Methods
  signAndExecuteTransaction: (transaction: Transaction) => Promise<any>;
  logout: () => void;
}

/**
 * Unified hook that works with both wallet and zkLogin
 */
export function useUnifiedAuth(): UnifiedAuthState {
  // Wallet connection
  const walletAccount = useCurrentAccount();
  const { mutateAsync: walletSignAndExecute } = useSignAndExecuteTransaction();

  // zkLogin
  const {
    isAuthenticated: zkLoginAuthenticated,
    session: zkLoginSession,
    isLoading: zkLoginLoading,
    signAndExecuteTransaction: zkLoginSignAndExecute,
    logout: zkLoginLogout,
  } = useZkLogin();

  // Determine auth method
  let authMethod: AuthMethod = null;
  let isAuthenticated = false;
  let address: string | null = null;

  if (walletAccount) {
    authMethod = 'wallet';
    isAuthenticated = true;
    address = walletAccount.address;
  } else if (zkLoginAuthenticated && zkLoginSession) {
    authMethod = 'zklogin';
    isAuthenticated = true;
    address = zkLoginSession.address;
  }

  // Unified transaction signing
  const signAndExecuteTransaction = async (transaction: Transaction) => {
    if (!isAuthenticated) {
      throw new Error('Not authenticated. Please connect a wallet or sign in with zkLogin.');
    }

    if (authMethod === 'wallet') {
      // Use wallet signing
      return await walletSignAndExecute({
        transaction,
      });
    } else if (authMethod === 'zklogin') {
      // Use zkLogin signing
      return await zkLoginSignAndExecute(transaction);
    } else {
      throw new Error('Unknown authentication method');
    }
  };

  // Unified logout
  const logout = () => {
    if (authMethod === 'zklogin') {
      zkLoginLogout();
    }
    // For wallet, users disconnect through the wallet UI
  };

  return {
    isAuthenticated,
    address,
    authMethod,
    isLoading: zkLoginLoading,
    signAndExecuteTransaction,
    logout,
  };
}

/**
 * Hook to get current user address (from either wallet or zkLogin)
 */
export function useUserAddress(): string | null {
  const { address } = useUnifiedAuth();
  return address;
}

/**
 * Hook to check if user is authenticated (via any method)
 */
export function useIsAuthenticated(): boolean {
  const { isAuthenticated } = useUnifiedAuth();
  return isAuthenticated;
}
