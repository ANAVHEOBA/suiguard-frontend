// zkLogin Core Utilities
// Handles OAuth flow, proof generation, and zkLogin address derivation

import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import { generateNonce, generateRandomness, jwtToAddress } from '@mysten/sui/zklogin';
import { getFullnodeUrl, SuiClient } from '@mysten/sui/client';
import { ZKLOGIN_CONFIG, OAUTH_ENDPOINTS, OAuthProvider } from './config';

const suiClient = new SuiClient({ url: getFullnodeUrl(ZKLOGIN_CONFIG.network) });

/**
 * Storage wrapper for zkLogin session data
 */
export const zkLoginStorage = {
  setEphemeralKey: (key: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.ephemeralPrivateKey, key),
  getEphemeralKey: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.ephemeralPrivateKey),

  setMaxEpoch: (epoch: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.maxEpoch, epoch),
  getMaxEpoch: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.maxEpoch),

  setRandomness: (randomness: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.randomness, randomness),
  getRandomness: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.randomness),

  setJwt: (jwt: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.jwt, jwt),
  getJwt: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.jwt),

  setSalt: (salt: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.salt, salt),
  getSalt: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.salt),

  setZkAddress: (address: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.zkAddress, address),
  getZkAddress: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.zkAddress),

  setProvider: (provider: string) => localStorage.setItem(ZKLOGIN_CONFIG.storageKeys.provider, provider),
  getProvider: (): string | null => localStorage.getItem(ZKLOGIN_CONFIG.storageKeys.provider),

  clearAll: () => {
    Object.values(ZKLOGIN_CONFIG.storageKeys).forEach(key => localStorage.removeItem(key));
  },
};

/**
 * Generate ephemeral keypair for zkLogin session
 */
export function generateEphemeralKeypair(): Ed25519Keypair {
  const keypair = new Ed25519Keypair();

  // Store the full secret key (64 bytes) as base64
  // This is necessary to properly reconstruct the keypair later
  const secretKeyB64 = keypair.getSecretKey();
  zkLoginStorage.setEphemeralKey(secretKeyB64);

  return keypair;
}

/**
 * Get current epoch from Sui network
 */
export async function getCurrentEpoch(): Promise<number> {
  const { epoch } = await suiClient.getLatestSuiSystemState();
  return Number(epoch);
}

/**
 * Begin OAuth login flow
 * Returns the OAuth URL to redirect the user to
 */
export async function beginOAuthFlow(provider: OAuthProvider): Promise<string> {
  const providerConfig = ZKLOGIN_CONFIG.providers[provider];

  if (!providerConfig.enabled || !providerConfig.clientId) {
    throw new Error(`${provider} OAuth is not configured`);
  }

  // Generate ephemeral keypair
  const ephemeralKeyPair = generateEphemeralKeypair();
  const ephemeralPublicKey = ephemeralKeyPair.getPublicKey();

  // Get current epoch and calculate max epoch
  const currentEpoch = await getCurrentEpoch();
  const maxEpoch = currentEpoch + ZKLOGIN_CONFIG.maxEpoch;
  zkLoginStorage.setMaxEpoch(maxEpoch.toString());

  // Generate nonce and randomness
  const randomness = generateRandomness();
  zkLoginStorage.setRandomness(randomness);

  const nonce = generateNonce(ephemeralPublicKey, maxEpoch, randomness);

  // Store provider
  zkLoginStorage.setProvider(provider);

  // Build OAuth URL
  const oauthEndpoint = OAUTH_ENDPOINTS[provider];
  const params = new URLSearchParams({
    client_id: providerConfig.clientId,
    redirect_uri: ZKLOGIN_CONFIG.redirectUri,
    response_type: 'id_token',
    response_mode: 'fragment', // Required for implicit flow security
    scope: 'openid email profile',
    nonce: nonce,
  });

  // Provider-specific parameters
  if (provider === 'google') {
    params.append('prompt', 'select_account');
  }

  return `${oauthEndpoint.authUrl}?${params.toString()}`;
}

/**
 * Complete OAuth flow after redirect
 * Extracts JWT from URL hash and stores it
 */
export function completeOAuthFlow(): string | null {
  // OAuth providers return id_token in URL hash
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  const idToken = params.get('id_token');

  if (!idToken) {
    console.error('No id_token found in OAuth redirect');
    return null;
  }

  // Store JWT
  zkLoginStorage.setJwt(idToken);

  return idToken;
}

/**
 * Get ZK proof from Mysten's prover service
 */
export async function getZkProof(jwt: string, salt: string): Promise<any> {
  const ephemeralKeyB64 = zkLoginStorage.getEphemeralKey();
  const randomness = zkLoginStorage.getRandomness();
  const maxEpoch = zkLoginStorage.getMaxEpoch();

  if (!ephemeralKeyB64 || !randomness || !maxEpoch) {
    throw new Error('Missing zkLogin session data');
  }

  // Reconstruct ephemeral keypair from stored secret key
  const ephemeralKeypair = Ed25519Keypair.fromSecretKey(ephemeralKeyB64);
  const ephemeralPublicKey = ephemeralKeypair.getPublicKey();

  // Prepare request to prover - encode public key as base64
  const proofRequest = {
    jwt,
    extendedEphemeralPublicKey: ephemeralPublicKey.toBase64(),
    maxEpoch: Number(maxEpoch),
    jwtRandomness: randomness,
    salt,
    keyClaimName: 'sub', // Standard claim for user identifier
  };

  console.log('Prover request:', { ...proofRequest, jwt: 'REDACTED' });

  // Call Mysten's prover service
  const response = await fetch(ZKLOGIN_CONFIG.proverUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(proofRequest),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Prover error response:', errorText);
    throw new Error(`Prover service error: ${response.statusText} - ${errorText}`);
  }

  return await response.json();
}

/**
 * Derive zkLogin address from JWT
 */
export async function deriveZkLoginAddress(jwt: string, salt: string): Promise<string> {
  const address = jwtToAddress(jwt, salt);
  zkLoginStorage.setZkAddress(address);
  zkLoginStorage.setSalt(salt);
  return address;
}

/**
 * Generate a user-specific salt (deterministic based on user ID)
 * In production, you might want to use a salt service
 */
export function generateUserSalt(userId: string): string {
  // Simple deterministic salt - in production use a proper salt service
  // For now, we'll just use a hash of the user ID
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString();
}

/**
 * Check if user has an active zkLogin session
 */
export function hasActiveSession(): boolean {
  const address = zkLoginStorage.getZkAddress();
  const jwt = zkLoginStorage.getJwt();
  const maxEpoch = zkLoginStorage.getMaxEpoch();

  if (!address || !jwt || !maxEpoch) {
    return false;
  }

  // Check if session hasn't expired
  // JWT exp claim is in seconds
  try {
    const jwtPayload = JSON.parse(atob(jwt.split('.')[1]));
    const expirationTime = jwtPayload.exp * 1000; // Convert to milliseconds

    if (Date.now() > expirationTime) {
      console.log('JWT expired');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error checking session:', error);
    return false;
  }
}

/**
 * Get current zkLogin session info
 */
export interface ZkLoginSession {
  address: string;
  provider: OAuthProvider;
  jwt: string;
  maxEpoch: number;
}

export function getCurrentSession(): ZkLoginSession | null {
  if (!hasActiveSession()) {
    return null;
  }

  const address = zkLoginStorage.getZkAddress()!;
  const provider = zkLoginStorage.getProvider() as OAuthProvider;
  const jwt = zkLoginStorage.getJwt()!;
  const maxEpoch = Number(zkLoginStorage.getMaxEpoch()!);

  return { address, provider, jwt, maxEpoch };
}

/**
 * Logout and clear all zkLogin session data
 */
export function logout() {
  zkLoginStorage.clearAll();
}
