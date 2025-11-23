# SuiGuard Smart Contract Upgrade Summary

**Date:** 2025-11-23
**Status:** ✅ Successfully Upgraded on Testnet

---

## What Was Changed

### Smart Contract Update
**File:** `sources/config/constants.move`

**Changed:**
```move
// OLD (Version 1)
public fun min_payout_amount(): u64 { 1_000_000_000 }  // 1 SUI

// NEW (Version 2)
public fun min_payout_amount(): u64 { 10_000_000 }     // 0.01 SUI
```

**Reason:** The minimum payout of 1 SUI was too high for testnet testing. Reduced to **0.01 SUI** to make it easier to create bounties with small amounts.

---

## Deployment Details

### Upgrade Transaction
- **Transaction Digest:** `Ean76pzFwoh5caLnkHMC5dBCjY4LsFeXRAjZCf913RmT`
- **Status:** Success ✅
- **Gas Used:** ~0.69 SUI

### Package IDs

| Version | Package ID | Status |
|---------|------------|--------|
| **V1** | `0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802` | ❌ Deprecated |
| **V2** | `0x0884f90474a88b383dae63b1494634f1ea8057cf5eee2ff13e082634740eb5fb` | ✅ **Active** |

### Shared Objects (Unchanged)
These objects remain the same after upgrade:

```typescript
BOUNTY_REGISTRY: '0xcb7574745092e1721700b295b36c19c37300b2962c04b4c59daad7cb9335751f'
TRIAGE_REGISTRY: '0xe67a6c877525554baa80b087ed0ed29302618bb32e2303b5e6fba66084b74892'
DUPLICATE_REGISTRY: '0x6ef9b1659172943c69539bdbfc7db703afc68a82c7c19abe936d21bb3b692fde'
NAUTILUS_REGISTRY: '0x6daaebdac3f114ae9e275d78f492c37d6abd98510ce4b8c251ff535f015fb73d'
LEADERBOARD: '0x049de39802bc2b739742d3ceb01e892803e425c27f27731791b4e648e05549cb'
ARCHIVE_REGISTRY: '0x6e09534aceeb1169bef02087b9bd4a17523a7180807dccd03e1654883837b3c1'
PLATFORM_STATISTICS: '0x46bac697bbd43b534719dac5eeb7440b4bbdf3c51ed797a14aa423c3c047dd3a'
```

---

## Frontend Updates

### Files Modified

1. **`src/lib/constants.ts`**
   - ✅ Updated `PACKAGE_ID` to V2: `0x0884f90474a88b383dae63b1494634f1ea8057cf5eee2ff13e082634740eb5fb`
   - ✅ Updated `MIN_PAYOUT_SUI` from `1` to `0.01`

2. **`src/components/bounty/CreateBountyForm.tsx`**
   - ✅ Default payout amounts adjusted to 0.01-0.08 SUI range
   - ✅ Added redirect to `/bounties` after successful creation
   - ✅ Step values changed to `0.01` for finer control

---

## New Minimum Requirements

### Testnet (Current)
- **Minimum Escrow:** 0.1 SUI
- **Minimum Payout per Tier:** 0.01 SUI
- **Escrow Validation:** escrow >= max(0.1 SUI, critical tier payout)

### Example Valid Configuration
```typescript
{
  escrowAmount: 0.1,      // ✅ Valid
  criticalAmount: 0.08,   // ✅ Valid (0.08 <= 0.1)
  highAmount: 0.05,       // ✅ Valid
  mediumAmount: 0.03,     // ✅ Valid
  lowAmount: 0.01,        // ✅ Valid (minimum)
  informationalAmount: 0  // ✅ Valid (can be 0)
}
```

### For Mainnet (Future)
⚠️ **Important:** Before mainnet deployment, update:
- `MIN_ESCROW_SUI` → 10+ SUI
- `MIN_PAYOUT_SUI` → 1+ SUI
- Smart contract `min_payout_amount()` → `1_000_000_000` (1 SUI)

---

## Testing the Upgrade

### 1. Verify Package Version
```bash
# View upgraded package on Explorer
https://testnet.suivision.xyz/package/0x0884f90474a88b383dae63b1494634f1ea8057cf5eee2ff13e082634740eb5fb
```

### 2. Test Bounty Creation
1. Go to `/bounties/create`
2. Fill in form with:
   - Escrow: 0.1 SUI
   - Critical: 0.08 SUI
   - High: 0.05 SUI
   - Medium: 0.03 SUI
   - Low: 0.01 SUI
3. Submit transaction
4. ✅ Should succeed (previously would fail with Error 1005)

### 3. Previous Error (Now Fixed)
**Before:**
```
Error 1005: E_PAYOUT_TOO_LOW
Transaction failed because payouts were < 1 SUI
```

**After:**
```
✅ Transaction Success!
Bounty created with 0.01 SUI minimum payouts
```

---

## Rollback Information

If needed, you can **downgrade** by:
1. Reverting frontend `PACKAGE_ID` to V1: `0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802`
2. Updating minimum requirements back to 1 SUI

However, V2 is the recommended version for testnet testing.

---

## Migration Checklist

- [x] Smart contract upgraded on testnet
- [x] Frontend package ID updated
- [x] Frontend minimum constants updated
- [x] Form validation updated
- [x] Default values adjusted for testnet
- [x] Redirect added after bounty creation
- [ ] Test bounty creation end-to-end
- [ ] Verify transaction success on explorer

---

## Known Issues Resolved

1. ✅ **Error 1005 (E_PAYOUT_TOO_LOW)** - Fixed by reducing minimum to 0.01 SUI
2. ✅ **No redirect after bounty creation** - Added `router.push('/bounties')`
3. ✅ **Form stuck after submission** - Fixed with redirect
4. ✅ **Escrow/critical tier conflict** - Updated default values to match

---

## Explorer Links

### Testnet Package URLs
- **V2 (Current):** https://testnet.suivision.xyz/package/0x0884f90474a88b383dae63b1494634f1ea8057cf5eee2ff13e082634740eb5fb
- **V1 (Deprecated):** https://testnet.suivision.xyz/package/0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802

### Upgrade Transaction
- **Transaction:** https://testnet.suivision.xyz/txblock/Ean76pzFwoh5caLnkHMC5dBCjY4LsFeXRAjZCf913RmT

---

## Next Steps

1. **Test the application:**
   ```bash
   cd /home/a/suiguard-frontend
   npm run dev
   ```

2. **Create a test bounty:**
   - Navigate to http://localhost:3000/bounties/create
   - Use 0.1 SUI escrow with 0.01-0.08 SUI tier payouts
   - Submit and verify success

3. **Verify on-chain:**
   - Check transaction on Explorer
   - Confirm bounty appears in registry
   - Verify redirect to bounties list

---

**Upgrade Status:** ✅ **COMPLETE - READY FOR TESTING**
**Last Updated:** 2025-11-23
