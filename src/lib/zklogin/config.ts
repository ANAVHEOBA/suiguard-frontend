// zkLogin Configuration for SuiGuard
// OAuth providers and zkLogin settings
// Updated 2025-11-23 for Testnet deployment

export const ZKLOGIN_CONFIG = {
  // Network
  network: 'testnet' as const,

  // OAuth Providers
  providers: {
    google: {
      clientId: '809741864040-99gep99m089nlj7eutkroutpgacv79ed.apps.googleusercontent.com',
      enabled: true,
    },
    facebook: {
      clientId: process.env.NEXT_PUBLIC_FACEBOOK_CLIENT_ID || '',
      enabled: false, // Enable when ready
    },
    twitch: {
      clientId: process.env.NEXT_PUBLIC_TWITCH_CLIENT_ID || '',
      enabled: false, // Enable when ready
    },
  },

  // Redirect URIs - Use dynamic detection
  redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : 'https://suiguard-frontend.vercel.app/auth/callback',

  // Prover service (Mysten's public prover)
  proverUrl: 'https://prover-dev.mystenlabs.com/v1',

  // Salt service (optional - can be self-hosted)
  // For now, we'll generate random salts client-side
  useSaltService: false,
  saltServiceUrl: '',

  // Session duration
  maxEpoch: 10, // Max epochs for ephemeral key validity

  // Storage keys
  storageKeys: {
    ephemeralPrivateKey: 'zklogin_ephemeral_key',
    maxEpoch: 'zklogin_max_epoch',
    randomness: 'zklogin_randomness',
    jwt: 'zklogin_jwt',
    salt: 'zklogin_salt',
    zkAddress: 'zklogin_address',
    provider: 'zklogin_provider',
  },
} as const;

// OAuth endpoints
export const OAUTH_ENDPOINTS = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  },
  twitch: {
    authUrl: 'https://id.twitch.tv/oauth2/authorize',
    tokenUrl: 'https://id.twitch.tv/oauth2/token',
  },
} as const;

export type OAuthProvider = 'google' | 'facebook' | 'twitch';
