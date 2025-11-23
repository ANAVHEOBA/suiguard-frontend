# SuiGuard Frontend - Testnet Migration Guide

**Date:** 2025-11-23
**Status:** ✅ Configuration Updated - Shared Object IDs Required

---

## Overview

The SuiGuard frontend has been updated to connect to the new **Sui Testnet** deployment. This migration moves the application from Devnet to Testnet with updated package IDs and reduced minimum requirements for easier testing.

---

## What Changed

### 1. Network Configuration
- **Old:** Sui Devnet
- **New:** Sui Testnet
- **RPC URL:** `https://fullnode.testnet.sui.io`

### 2. Package IDs

#### Main Package (Bounty, Triage, Reputation, Payout)
- **Old (Devnet):** `0x6d0b40c211463251e6ef066bb45988472d2005424eb403c4e06f6c0986642b89`
- **New (Testnet):** `0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802`

#### Communications Package (Messaging & Forum)
- **Old (Devnet):** `0x5a9602eb8e40a944b039e5fecc416ed3717e6d83facdcb868cf399843777ff83`
- **New (Testnet):** `0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a`

### 3. Minimum Requirements

#### Bounty Creation
- **Old Minimum Escrow:** 10 SUI
- **New Minimum Escrow:** 0.1 SUI (TESTNET - for easier testing)
- **Minimum Payout per Tier:** 1 SUI (unchanged)
- **New Validation:** Escrow must be >= critical tier payout amount

⚠️ **For Production/Mainnet:** Increase `MIN_ESCROW_SUI` back to 10+ SUI

### 4. Shared Object IDs

**IMPORTANT:** All shared object IDs have changed and need to be obtained from the package initialization transaction.

---

## Files Updated

### ✅ Completed Updates

1. **`src/lib/constants.ts`**
   - Network: `devnet` → `testnet`
   - Main Package ID updated
   - Communications Package ID updated
   - MIN_ESCROW_SUI: `10` → `0.1`
   - Shared object IDs: Marked with `TODO_OBTAIN_FROM_INIT_TX`

2. **`src/lib/zklogin/config.ts`**
   - Network: `devnet` → `testnet`

3. **`src/components/bounty/CreateBountyForm.tsx`**
   - Default payout amounts adjusted for testnet
   - Added validation: escrow >= critical tier payout
   - Updated error messages to mention Testnet

---

## Required Actions

### ⚠️ CRITICAL: Update Shared Object IDs

The shared object IDs are currently set to placeholder values (`TODO_OBTAIN_FROM_INIT_TX`). You must update these before the app will work.

#### How to Find Shared Object IDs

**Option 1: View Deployment Transaction**

1. Visit the package on Sui Explorer (Testnet):
   - Main Package: https://testnet.suivision.xyz/package/0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802
   - Communications: https://testnet.suivision.xyz/package/0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a

2. Look for the initialization transaction (publish transaction)

3. Find created objects in the transaction results

**Option 2: Query Package Events**

```bash
# Using Sui CLI
sui client call --package 0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802 \
  --module bounty_api \
  --function create_bounty_program \
  --args [...]

# The transaction will return all shared object IDs
```

**Option 3: First Contract Call**

Make a test transaction that uses the contract. The error message or transaction result will include the required shared object IDs.

#### Required Shared Objects

**Main Package** (`src/lib/constants.ts` → `SHARED_OBJECTS`):
- `BOUNTY_REGISTRY` - Type: `suiguard::bounty_registry::ProgramRegistry`
- `TRIAGE_REGISTRY` - Type: `suiguard::triage_types::TriageRegistry`
- `DUPLICATE_REGISTRY` - Type: `suiguard::duplicate_registry::DuplicateRegistry`
- `NAUTILUS_REGISTRY` - Type: `suiguard::nautilus_registry::EnclaveRegistry`
- `LEADERBOARD` - Type: `suiguard::statistics_types::Leaderboard`
- `ARCHIVE_REGISTRY` - Type: `suiguard::archive_types::ArchiveRegistry`
- `PLATFORM_STATISTICS` - Type: `suiguard::statistics_types::PlatformStatistics`

**Communications Package** (`src/lib/constants.ts` → `COMMS_SHARED_OBJECTS`):
- `CONVERSATION_REGISTRY` - Type: `suiguard_communications::messaging_types::ConversationRegistry`
- `FORUM_REGISTRY` - Type: `suiguard_communications::forum_types::ForumRegistry`
- `VOTE_RECORD` - Type: `suiguard_communications::forum_types::VoteRecord`

#### Update Process

1. Obtain the object IDs using one of the methods above
2. Open `src/lib/constants.ts`
3. Replace each `'TODO_OBTAIN_FROM_INIT_TX'` with the actual object ID
4. Save the file

Example:
```typescript
export const SHARED_OBJECTS = {
  BOUNTY_REGISTRY: '0xabc123...', // Replace with actual ID
  TRIAGE_REGISTRY: '0xdef456...',
  // ... etc
} as const;
```

---

## Testing Checklist

After updating the shared object IDs, test the following functionality:

### Basic Connectivity
- [ ] App loads without errors
- [ ] Wallet connection works (Sui Wallet, Suiet, etc.)
- [ ] zkLogin authentication works (Google OAuth)
- [ ] Switch to Testnet network in your wallet

### Bounty Management
- [ ] View bounties list (may be empty initially)
- [ ] Create new bounty program with 0.1 SUI escrow
- [ ] Test validation: escrow < critical tier shows error
- [ ] Successfully create a test bounty

### Bug Report Submission
- [ ] Submit a test bug report
- [ ] Check report submission fee (0.1 SUI)
- [ ] View submitted report

### Triage & Voting
- [ ] Create triage vote on a report
- [ ] Cast votes on severity/duplicates
- [ ] Finalize vote

### Communications
- [ ] Send direct message
- [ ] Create forum post
- [ ] Reply to post
- [ ] Vote on forum content

---

## Get Testnet SUI

You'll need Testnet SUI for testing:

**Sui Testnet Faucet:**
- https://faucet.sui.io
- Select "Testnet" network
- Enter your wallet address
- Request 1 SUI (can request every 24 hours)

---

## Troubleshooting

### Error: "Object ID not found"
→ You haven't updated the shared object IDs yet. See "Update Shared Object IDs" section above.

### Error: "Escrow too low" (Error 1001)
→ Your escrow amount must be >= 0.1 SUI AND >= critical tier payout amount.

### Error: "Insufficient balance"
→ Get more Testnet SUI from the faucet: https://faucet.sui.io

### Error: "Wrong network"
→ Switch your wallet to Testnet:
  - Sui Wallet: Settings → Network → Testnet
  - Suiet: Settings → Network → Testnet

### zkLogin Not Working
→ Check:
  - Google OAuth redirect URI includes testnet domain
  - `NEXT_PUBLIC_ZKLOGIN_REDIRECT_URI` in `.env.local` is correct
  - Clear browser localStorage and try again

---

## Deployment Configuration

### Environment Variables (`.env.local`)

```bash
# OAuth Configuration
NEXT_PUBLIC_GOOGLE_CLIENT_ID=809741864040-99gep99m089nlj7eutkroutpgacv79ed.apps.googleusercontent.com
NEXT_PUBLIC_ZKLOGIN_REDIRECT_URI=http://localhost:3000/auth/callback

# Optional OAuth providers (currently disabled)
# NEXT_PUBLIC_FACEBOOK_CLIENT_ID=
# NEXT_PUBLIC_TWITCH_CLIENT_ID=
```

### Build & Run

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

---

## Package Explorer Links

### Sui Explorer (Testnet)
- **Main Package:** https://testnet.suivision.xyz/package/0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802
- **Communications:** https://testnet.suivision.xyz/package/0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a

### SuiScan (Testnet)
- **Main Package:** https://suiscan.xyz/testnet/object/0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802
- **Communications:** https://suiscan.xyz/testnet/object/0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a

---

## Reverting to Devnet (If Needed)

If you need to revert to the old Devnet deployment:

1. **Update `src/lib/constants.ts`:**
   ```typescript
   export const NETWORK = 'devnet';
   export const PACKAGE_ID = '0x6d0b40c211463251e6ef066bb45988472d2005424eb403c4e06f6c0986642b89';
   export const COMMS_PACKAGE_ID = '0x5a9602eb8e40a944b039e5fecc416ed3717e6d83facdcb868cf399843777ff83';
   export const MIN_ESCROW_SUI = 10;
   ```

2. **Update shared object IDs** back to Devnet values (see git history)

3. **Update `src/lib/zklogin/config.ts`:**
   ```typescript
   network: 'devnet' as const,
   ```

4. **Update `CreateBountyForm.tsx`** default values for 10 SUI minimum

---

## Production Deployment Checklist

Before deploying to production/mainnet:

- [ ] Update `MIN_ESCROW_SUI` to appropriate amount (10+ SUI)
- [ ] Update all package IDs to mainnet deployment
- [ ] Update `NETWORK` to `'mainnet'`
- [ ] Update zkLogin config to `'mainnet'`
- [ ] Test all core functionality on mainnet testnet first
- [ ] Update Walrus URLs if using mainnet Walrus
- [ ] Review and update OAuth redirect URIs for production domain
- [ ] Enable monitoring and error tracking
- [ ] Verify all shared object IDs are correct

---

## Support & Resources

- **Sui Testnet Faucet:** https://faucet.sui.io
- **Sui Explorer:** https://testnet.suivision.xyz
- **SuiScan:** https://suiscan.xyz/testnet
- **Sui Documentation:** https://docs.sui.io
- **SuiGuard Deployment Info:** See `TESTNET_DEPLOYMENT.md` and `DEPLOYMENT_SUMMARY.md`

---

**Migration Status:** ✅ Configuration Updated - Shared Object IDs Required
**Last Updated:** 2025-11-23
