# zkLogin Setup Guide

This guide explains how to set up and use zkLogin authentication in SuiGuard.

## What is zkLogin?

zkLogin allows users to authenticate using familiar OAuth providers (Google, Facebook, Twitch) without needing a crypto wallet. It uses zero-knowledge proofs to securely link OAuth identities to Sui blockchain addresses.

## Features

- 🔐 Passwordless authentication via OAuth
- 🎯 No wallet installation required
- 🔒 Privacy-preserving zero-knowledge proofs
- 🌐 Support for Google, Facebook, and Twitch
- 🔄 Seamless transaction signing

## Setup Instructions

### 1. Configure Google OAuth (Required)

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select an existing one
3. Navigate to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
4. Choose "Web application" as the application type
5. Add authorized redirect URIs:
   - For local development: `http://localhost:3000/auth/callback`
   - For production: `https://yourdomain.com/auth/callback`
6. Copy the Client ID and add it to your `.env.local`:

```bash
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NEXT_PUBLIC_ZKLOGIN_REDIRECT_URI=http://localhost:3000/auth/callback
```

### 2. Configure Facebook OAuth (Optional)

1. Go to [Facebook Developers](https://developers.facebook.com/apps)
2. Create a new app or select an existing one
3. Add "Facebook Login" product
4. In Settings → Basic, copy your App ID
5. In Facebook Login Settings, add redirect URIs:
   - `http://localhost:3000/auth/callback`
   - `https://yourdomain.com/auth/callback`
6. Add to `.env.local`:

```bash
NEXT_PUBLIC_FACEBOOK_CLIENT_ID=your-facebook-app-id
```

7. Enable Facebook provider in `src/lib/zklogin/config.ts`:

```typescript
facebook: {
  clientId: process.env.NEXT_PUBLIC_FACEBOOK_CLIENT_ID || '',
  enabled: true, // Change to true
}
```

### 3. Configure Twitch OAuth (Optional)

1. Go to [Twitch Developers Console](https://dev.twitch.tv/console/apps)
2. Register a new application
3. Set OAuth Redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://yourdomain.com/auth/callback`
4. Copy the Client ID and add to `.env.local`:

```bash
NEXT_PUBLIC_TWITCH_CLIENT_ID=your-twitch-client-id
```

5. Enable Twitch provider in `src/lib/zklogin/config.ts`

## How It Works

### User Flow

1. User clicks "Continue with Google" (or other provider)
2. Redirected to OAuth provider for authentication
3. After successful OAuth, redirected back to `/auth/callback`
4. App generates ephemeral keypair and requests ZK proof
5. Mysten's prover service generates the proof
6. User's zkLogin address is derived from JWT + salt
7. User is authenticated and can sign transactions

### Transaction Signing

zkLogin users can sign transactions just like wallet users:

```typescript
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';

function MyComponent() {
  const { signAndExecuteTransaction, authMethod } = useUnifiedAuth();

  const handleSubmit = async () => {
    const tx = new Transaction();
    // ... build transaction

    const result = await signAndExecuteTransaction(tx);
    console.log('Transaction result:', result);
  };
}
```

The `useUnifiedAuth` hook automatically detects whether the user is authenticated via wallet or zkLogin and signs accordingly.

## Architecture

### Key Files

- `/src/lib/zklogin/config.ts` - OAuth provider configuration
- `/src/lib/zklogin/zklogin.ts` - Core zkLogin utilities
- `/src/hooks/useZkLogin.ts` - React hook for zkLogin auth
- `/src/hooks/useUnifiedAuth.ts` - Unified hook for both wallet and zkLogin
- `/src/components/ZkLoginButton.tsx` - OAuth login buttons
- `/src/components/AuthModal.tsx` - Authentication modal UI
- `/src/app/auth/callback/page.tsx` - OAuth callback handler

### Session Storage

zkLogin session data is stored in browser localStorage:

- `zklogin_ephemeral_key` - Ephemeral private key
- `zklogin_max_epoch` - Session expiration epoch
- `zklogin_randomness` - Randomness for proof generation
- `zklogin_jwt` - OAuth JWT token
- `zklogin_salt` - User-specific salt
- `zklogin_address` - Derived zkLogin address
- `zklogin_provider` - OAuth provider used

### Security Considerations

1. **Ephemeral Keys**: Generated fresh for each session, expires after 10 epochs (~24 hours)
2. **Proof Generation**: Handled by Mysten's trusted prover service
3. **Salt**: User-specific deterministic salt ensures consistent addresses
4. **JWT Validation**: Proofs verify JWT authenticity without exposing private data

## Testing

### Local Development

1. Set up Google OAuth with `http://localhost:3000/auth/callback`
2. Add environment variables to `.env.local`
3. Run the development server:

```bash
npm run dev
```

4. Click "Connect" button and select "Continue with Google"
5. Complete OAuth flow
6. You should be redirected to dashboard with zkLogin session

### Verify Session

Open browser console and check:

```javascript
// Should show your zkLogin address
localStorage.getItem('zklogin_address');

// Should show 'google'
localStorage.getItem('zklogin_provider');
```

## Troubleshooting

### "No JWT token found in OAuth response"

- Check redirect URI in OAuth provider settings matches exactly
- Ensure provider is using `response_type=id_token` (implicit flow)

### "Prover service error"

- Check network connectivity to `https://prover-dev.mystenlabs.com/v1`
- Verify JWT is valid and not expired
- Try regenerating session (logout and login again)

### "Missing zkLogin session data"

- Clear localStorage and try logging in again
- Check browser console for errors during OAuth callback

### Session Expired

- zkLogin sessions expire after 10 epochs (~24 hours)
- Users need to re-authenticate after expiration
- Consider implementing auto-refresh or session extension

## Migration from Wallet-Only

If you have existing hooks using wallet-only signing, update them to use `useUnifiedAuth`:

```typescript
// Before (wallet-only)
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';

const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

// After (wallet + zkLogin)
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';

const { signAndExecuteTransaction } = useUnifiedAuth();
```

## Production Deployment

1. Set up OAuth providers with production redirect URIs
2. Add production environment variables
3. Consider using a dedicated salt service instead of client-side generation
4. Monitor proof generation latency and implement loading states
5. Add error tracking for failed OAuth flows

## Resources

- [Sui zkLogin Documentation](https://docs.sui.io/concepts/cryptography/zklogin)
- [zkLogin Examples](https://github.com/MystenLabs/sui/tree/main/sdk/zklogin)
- [Mysten Labs Prover Service](https://docs.sui.io/concepts/cryptography/zklogin#prover-service)

## Support

For issues or questions about zkLogin implementation:

1. Check console logs for detailed error messages
2. Verify OAuth provider configuration
3. Test with fresh browser session (clear localStorage)
4. Check network tab for failed API calls
