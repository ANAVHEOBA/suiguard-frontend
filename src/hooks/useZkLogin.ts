// React hook for zkLogin authentication
// Manages zkLogin session state and provides login/logout functions

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Transaction } from '@mysten/sui/transactions';
import { SuiClient } from '@mysten/sui/client';
import { OAuthProvider } from '@/lib/zklogin/config';
import {
  beginOAuthFlow,
  completeOAuthFlow,
  deriveZkLoginAddress,
  generateUserSalt,
  getZkProof,
  hasActiveSession,
  getCurrentSession,
  logout as zkLogout,
  zkLoginStorage,
  ZkLoginSession,
} from '@/lib/zklogin/zklogin';
import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import { getZkLoginSignature } from '@mysten/sui/zklogin';
import { NETWORK } from '@/lib/constants';

// Initialize Sui client using network from constants
const suiClient = new SuiClient({
  url: NETWORK === 'testnet'
    ? 'https://fullnode.testnet.sui.io:443'
    : 'https://fullnode.devnet.sui.io:443'
});

export interface UseZkLoginReturn {
  // State
  isAuthenticated: boolean;
  session: ZkLoginSession | null;
  isLoading: boolean;
  error: string | null;

  // Methods
  login: (provider: OAuthProvider) => Promise<void>;
  logout: () => void;
  handleOAuthCallback: () => Promise<void>;
  signAndExecuteTransaction: (transaction: Transaction) => Promise<any>;
}

/**
 * Hook for zkLogin authentication
 */
export function useZkLogin(): UseZkLoginReturn {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState<ZkLoginSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = () => {
      if (hasActiveSession()) {
        const currentSession = getCurrentSession();
        setSession(currentSession);
        setIsAuthenticated(true);
      }
      setIsLoading(false);
    };

    checkSession();
  }, []);

  /**
   * Begin OAuth login flow
   */
  const login = useCallback(async (provider: OAuthProvider) => {
    try {
      setIsLoading(true);
      setError(null);

      // Get OAuth URL and redirect
      const oauthUrl = await beginOAuthFlow(provider);
      window.location.href = oauthUrl;
    } catch (err) {
      console.error('Login error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start login');
      setIsLoading(false);
    }
  }, []);

  /**
   * Handle OAuth callback after redirect
   * Call this from your /auth/callback page
   */
  const handleOAuthCallback = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Extract JWT from URL
      const jwt = completeOAuthFlow();
      if (!jwt) {
        throw new Error('No JWT token found in OAuth response');
      }

      // Parse JWT to get user identifier
      const jwtPayload = JSON.parse(atob(jwt.split('.')[1]));
      const userId = jwtPayload.sub; // Subject claim = unique user ID

      // Generate deterministic salt for this user
      const salt = generateUserSalt(userId);

      // Derive zkLogin address
      const zkAddress = await deriveZkLoginAddress(jwt, salt);

      console.log('zkLogin address derived:', zkAddress);

      // Get ZK proof from prover service
      // Note: This can take a few seconds
      console.log('Requesting ZK proof from prover...');
      const proof = await getZkProof(jwt, salt);
      console.log('ZK proof obtained');

      // Session is now complete
      const currentSession = getCurrentSession();
      setSession(currentSession);
      setIsAuthenticated(true);
      setIsLoading(false);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      console.error('OAuth callback error:', err);
      setError(err instanceof Error ? err.message : 'Failed to complete login');
      setIsLoading(false);

      // Redirect to home on error
      setTimeout(() => router.push('/'), 3000);
    }
  }, [router]);

  /**
   * Logout and clear session
   */
  const logout = useCallback(() => {
    zkLogout();
    setSession(null);
    setIsAuthenticated(false);
    router.push('/');
  }, [router]);

  /**
   * Sign and execute a transaction with zkLogin
   */
  const signAndExecuteTransaction = useCallback(
    async (transaction: Transaction) => {
      if (!isAuthenticated || !session) {
        throw new Error('Not authenticated with zkLogin');
      }

      try {
        // Get ephemeral keypair
        const ephemeralKeyB64 = zkLoginStorage.getEphemeralKey();
        if (!ephemeralKeyB64) {
          throw new Error('Ephemeral key not found');
        }

        // Reconstruct keypair from stored secret key
        const ephemeralKeypair = Ed25519Keypair.fromSecretKey(ephemeralKeyB64);

        // Get stored data
        const jwt = zkLoginStorage.getJwt();
        const salt = zkLoginStorage.getSalt();
        const maxEpoch = zkLoginStorage.getMaxEpoch();

        if (!jwt || !salt || !maxEpoch) {
          throw new Error('Missing zkLogin session data');
        }

        // Get ZK proof
        const proof = await getZkProof(jwt, salt);

        // Build transaction with zkLogin signer
        transaction.setSender(session.address);

        // Sign with ephemeral key
        const { bytes, signature: userSignature } = await transaction.sign({
          client: suiClient,
          signer: ephemeralKeypair,
        });

        // Get zkLogin signature
        const zkLoginSignature = getZkLoginSignature({
          inputs: {
            ...proof,
            addressSeed: salt,
          },
          maxEpoch: Number(maxEpoch),
          userSignature,
        });

        // Execute transaction
        const rpcUrl = NETWORK === 'testnet'
          ? 'https://fullnode.testnet.sui.io:443'
          : 'https://fullnode.devnet.sui.io:443';

        const response = await fetch(rpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'sui_executeTransactionBlock',
            params: [
              bytes,
              [zkLoginSignature],
              {
                showEffects: true,
                showObjectChanges: true,
              },
            ],
          }),
        });

        const result = await response.json();

        if (result.error) {
          throw new Error(result.error.message);
        }

        return result.result;
      } catch (err) {
        console.error('Transaction signing error:', err);
        throw err;
      }
    },
    [isAuthenticated, session]
  );

  return {
    isAuthenticated,
    session,
    isLoading,
    error,
    login,
    logout,
    handleOAuthCallback,
    signAndExecuteTransaction,
  };
}
