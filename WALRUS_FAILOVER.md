# Walrus Multi-Publisher Failover System

**Date:** 2025-11-23
**Status:** ✅ Active

---

## Overview

SuiGuard now uses **automatic failover across 15 Walrus publishers** and **12 aggregators** to prevent rate limiting issues and ensure high availability.

---

## How It Works

### Upload (Publishing)
When creating a bounty, the system:
1. Tries the first publisher in the pool
2. If rate-limited (429) or failed, **immediately switches to the next publisher**
3. Continues rotating through all 15 publishers until one succeeds
4. **No delays or waiting** - instant failover

### Download (Aggregation)
When reading bounty details:
1. Tries the first aggregator
2. If failed, switches to the next one
3. Continues until data is retrieved

---

## Publishers Pool (15 Total)

```typescript
1. wal-publisher-testnet.staketab.org
2. sui-walrus-testnet-publisher.bwarelabs.com
3. walrus-testnet-publisher.stakecraft.com
4. publisher.walrus-testnet.h2o-nodes.com
5. walrus-testnet-publisher.everstake.one
6. walrus-testnet-publisher.nodeinfra.com
7. walrus-testnet-publisher.nodes.guru
8. walrus-publisher.rubynodes.io
9. walrus-testnet-publisher.nami.cloud
10. walrus-testnet-publisher.stakely.io
11. walrus-testnet-publisher.crouton.digital
12. walrus-testnet-publisher.chainbase.online
13. walrus-testnet-publisher.redundex.com
14. publisher.walrus-testnet.walrus.space (original)
15. testnet-publisher-walrus.kiliglab.io
```

---

## Aggregators Pool (12 Total)

```typescript
1. wal-aggregator-testnet.staketab.org
2. sui-walrus-tn-aggregator.bwarelabs.com
3. walrus-testnet-aggregator.stakecraft.com
4. aggregator.walrus-testnet.h2o-nodes.com
5. walrus-testnet-aggregator.nodeinfra.com
6. walrus-testnet-aggregator.nodes.guru
7. walrus-aggregator.rubynodes.io
8. walrus-testnet-aggregator.nami.cloud
9. walrus-cache-testnet.latitude-sui.com
10. walrus-testnet.blockscope.net
11. aggregator.walrus-testnet.walrus.space (original)
12. testnet-aggregator-walrus.kiliglab.io
```

---

## Console Logs

You'll see detailed logs during uploads:

```
[1/15] Trying publisher: wal-publisher-testnet.staketab.org
❌ wal-publisher-testnet.staketab.org: Rate limited (429): too many requests
[2/15] Trying publisher: sui-walrus-testnet-publisher.bwarelabs.com
✅ Successfully uploaded to sui-walrus-testnet-publisher.bwarelabs.com
📦 Blob ID: abc123...
```

---

## Benefits

✅ **No single point of failure** - If one publisher is down/rate-limited, others work
✅ **Instant failover** - No waiting between retries
✅ **15x capacity** - 15 different rate limit pools instead of 1
✅ **Shared by all users** - All SuiGuard users benefit from the pool
✅ **Automatic** - No configuration needed

---

## Rate Limit Strategy

**Before:** 1 publisher → gets rate-limited → wait 5+ minutes
**After:** 15 publishers → instant rotation → almost never blocked

Even if **14 publishers are rate-limited**, the 15th will still work!

---

## Source

All publishers/aggregators from official docs:
https://docs.wal.app/usage/web-api.html

---

## Files Modified

- `src/lib/constants.ts` - Added `WALRUS_PUBLISHERS` and `WALRUS_AGGREGATORS` arrays
- `src/lib/walrus/client.ts` - Implemented rotation logic for uploads and downloads

---

**Status:** ✅ **READY TO USE**
**Last Updated:** 2025-11-23
