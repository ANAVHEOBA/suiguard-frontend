// SuiGuard Smart Contract Constants
// Network: Sui Testnet
// Last Updated: 2025-11-23
// Deployment: See TESTNET_DEPLOYMENT.md for details

export const NETWORK = 'testnet';

// Main Package (Bounty, Triage, Reputation, Payout)
// Version 2 - Upgraded 2025-11-23 (reduced min payout to 0.01 SUI for testnet)
export const PACKAGE_ID = '0x0884f90474a88b383dae63b1494634f1ea8057cf5eee2ff13e082634740eb5fb';

// Communications Package (Messaging & Forum)
// Version 1 - Deployed 2025-11-23
export const COMMS_PACKAGE_ID = '0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a';

// Main Package Shared Objects (Testnet)
// Retrieved from deployment transaction on 2025-11-23
export const SHARED_OBJECTS = {
  BOUNTY_REGISTRY: '0xcb7574745092e1721700b295b36c19c37300b2962c04b4c59daad7cb9335751f',
  TRIAGE_REGISTRY: '0xe67a6c877525554baa80b087ed0ed29302618bb32e2303b5e6fba66084b74892',
  DUPLICATE_REGISTRY: '0x6ef9b1659172943c69539bdbfc7db703afc68a82c7c19abe936d21bb3b692fde',
  NAUTILUS_REGISTRY: '0x6daaebdac3f114ae9e275d78f492c37d6abd98510ce4b8c251ff535f015fb73d',
  LEADERBOARD: '0x049de39802bc2b739742d3ceb01e892803e425c27f27731791b4e648e05549cb',
  ARCHIVE_REGISTRY: '0x6e09534aceeb1169bef02087b9bd4a17523a7180807dccd03e1654883837b3c1',
  PLATFORM_STATISTICS: '0x46bac697bbd43b534719dac5eeb7440b4bbdf3c51ed797a14aa423c3c047dd3a',
} as const;

// Communications Package Shared Objects (Testnet)
// Retrieved from deployment transaction on 2025-11-23
export const COMMS_SHARED_OBJECTS = {
  CONVERSATION_REGISTRY: '0x9fed0ab7647baf574ec1599486fce64b354f7468aca366e88f48a9417a79172b',
  FORUM_REGISTRY: '0xa6e1de9a9754cc3c1f4ce5ea529ce27ee8e0b2e75605a1d5ee95311139f50f7d',
  VOTE_RECORD: '0x52312f8c2598381b40ff2e8199c586c12840df8e4ab4bead4a8911c889ef1440',
} as const;

// Sui System Objects
export const SUI_CLOCK = '0x6';

// Severity Levels (IMPORTANT: inverted from typical - 0 is highest)
export const SEVERITY = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  INFORMATIONAL: 4,
} as const;

export const SEVERITY_LABELS = {
  [SEVERITY.CRITICAL]: 'Critical',
  [SEVERITY.HIGH]: 'High',
  [SEVERITY.MEDIUM]: 'Medium',
  [SEVERITY.LOW]: 'Low',
  [SEVERITY.INFORMATIONAL]: 'Informational',
} as const;

// Vulnerability Categories
export const CATEGORY = {
  REENTRANCY: 0,
  OVERFLOW: 1,
  LOGIC_ERROR: 2,
  ACCESS_CONTROL: 3,
  PRICE_MANIPULATION: 4,
  DENIAL_OF_SERVICE: 5,
  FRONT_RUNNING: 6,
  OTHER: 7,
} as const;

export const CATEGORY_LABELS = {
  [CATEGORY.REENTRANCY]: 'Reentrancy',
  [CATEGORY.OVERFLOW]: 'Overflow',
  [CATEGORY.LOGIC_ERROR]: 'Logic Error',
  [CATEGORY.ACCESS_CONTROL]: 'Access Control',
  [CATEGORY.PRICE_MANIPULATION]: 'Price Manipulation',
  [CATEGORY.DENIAL_OF_SERVICE]: 'Denial of Service',
  [CATEGORY.FRONT_RUNNING]: 'Front Running',
  [CATEGORY.OTHER]: 'Other',
} as const;

// Bounty Status
export const BOUNTY_STATUS = {
  ACTIVE: true,
  PAUSED: false,
} as const;

// Report Status
export const REPORT_STATUS = {
  SUBMITTED: 0,
  UNDER_REVIEW: 1,
  ACCEPTED: 2,
  REJECTED: 3,
  DUPLICATE: 4,
  WITHDRAWN: 5,
  PAID: 6,
} as const;

export const REPORT_STATUS_LABELS = {
  [REPORT_STATUS.SUBMITTED]: 'Submitted',
  [REPORT_STATUS.UNDER_REVIEW]: 'Under Review',
  [REPORT_STATUS.ACCEPTED]: 'Accepted',
  [REPORT_STATUS.REJECTED]: 'Rejected',
  [REPORT_STATUS.DUPLICATE]: 'Duplicate',
  [REPORT_STATUS.WITHDRAWN]: 'Withdrawn',
  [REPORT_STATUS.PAID]: 'Paid',
} as const;

// Triage Vote Types
export const VOTE_TYPE = {
  SEVERITY: 0,
  DUPLICATE: 1,
} as const;

export const VOTE_TYPE_LABELS = {
  [VOTE_TYPE.SEVERITY]: 'Severity Vote',
  [VOTE_TYPE.DUPLICATE]: 'Duplicate Vote',
} as const;

// Triage voting durations (in days)
export const MIN_VOTE_DURATION_DAYS = 1;
export const MAX_VOTE_DURATION_DAYS = 14;
export const DEFAULT_VOTE_DURATION_DAYS = 7;

// Disclosure timeline constants (in days)
export const DEFAULT_DISCLOSURE_DEADLINE_DAYS = 90;
export const MIN_DAYS_BEFORE_EARLY_DISCLOSURE = 14; // Must wait at least 14 days
export const DISCLOSURE_WARNING_DAYS = 7; // Show warning when < 7 days remaining

// Minimum Requirements (Updated 2025-11-23)
// ⚠️ TESTNET VALUES - For production/mainnet, increase these amounts significantly
export const MIN_ESCROW_SUI = 0.1; // 0.1 SUI minimum escrow (TESTNET - reduced for easier testing)
export const MIN_PAYOUT_SUI = 0.01; // 0.01 SUI minimum per severity tier (TESTNET - for easier testing)
export const MIN_PROGRAM_DURATION_DAYS = 30;
export const MAX_PROGRAM_DURATION_DAYS = 365;
export const DEFAULT_DISCLOSURE_DAYS = 90;

// SUI Decimals & Conversion
export const SUI_DECIMALS = 9;
export const MIST_PER_SUI = 1_000_000_000;

// Conversion helpers
export const toSUI = (mist: number | bigint | string): number => {
  if (typeof mist === 'string') {
    return Number(mist) / MIST_PER_SUI;
  }
  return Number(mist) / MIST_PER_SUI;
};

export const toMIST = (sui: number): bigint => {
  return BigInt(Math.floor(sui * MIST_PER_SUI));
};

// Module paths - Main Package
export const MODULES = {
  BOUNTY_API: `${PACKAGE_ID}::bounty_api`,
  REPORT_API: `${PACKAGE_ID}::report_api`,
  PAYOUT_API: `${PACKAGE_ID}::payout_api`,
  TRIAGE_API: `${PACKAGE_ID}::triage_api`,
  TRIAGE_VOTING: `${PACKAGE_ID}::triage_voting`,
  DISCLOSURE_API: `${PACKAGE_ID}::disclosure_api`,
  REPORT_RESPONSE: `${PACKAGE_ID}::report_response`,
} as const;

// Module paths - Communications Package
export const COMMS_MODULES = {
  MESSAGING_API: `${COMMS_PACKAGE_ID}::messaging_api`,
  FORUM_API: `${COMMS_PACKAGE_ID}::forum_api`,
} as const;

// Walrus Configuration
// Multiple publishers for automatic failover when rate-limited
// Full list: https://docs.wal.app/usage/web-api.html
export const WALRUS_PUBLISHERS = [
  'https://wal-publisher-testnet.staketab.org/v1/blobs',
  'https://sui-walrus-testnet-publisher.bwarelabs.com/v1/blobs',
  'https://walrus-testnet-publisher.stakecraft.com/v1/blobs',
  'https://publisher.walrus-testnet.h2o-nodes.com/v1/blobs',
  'https://walrus-testnet-publisher.everstake.one/v1/blobs',
  'https://walrus-testnet-publisher.nodeinfra.com/v1/blobs',
  'https://walrus-testnet-publisher.nodes.guru/v1/blobs',
  'https://walrus-publisher.rubynodes.io/v1/blobs',
  'https://walrus-testnet-publisher.nami.cloud/v1/blobs',
  'https://walrus-testnet-publisher.stakely.io/v1/blobs',
  'https://walrus-testnet-publisher.crouton.digital/v1/blobs',
  'https://walrus-testnet-publisher.chainbase.online/v1/blobs',
  'https://walrus-testnet-publisher.redundex.com/v1/blobs',
  'https://publisher.walrus-testnet.walrus.space/v1/blobs',
  'https://testnet-publisher-walrus.kiliglab.io/v1/blobs',
] as const;

export const WALRUS_AGGREGATORS = [
  // Put working aggregators first (bwarelabs works reliably)
  'https://sui-walrus-tn-aggregator.bwarelabs.com/v1',
  'https://walrus-testnet-aggregator.stakecraft.com/v1',
  'https://aggregator.walrus-testnet.h2o-nodes.com/v1',
  'https://walrus-testnet-aggregator.nodeinfra.com/v1',
  'https://walrus-testnet-aggregator.nodes.guru/v1',
  'https://walrus-aggregator.rubynodes.io/v1',
  'https://walrus-testnet-aggregator.nami.cloud/v1',
  'https://walrus-cache-testnet.latitude-sui.com/v1',
  'https://walrus-testnet.blockscope.net/v1',
  'https://aggregator.walrus-testnet.walrus.space/v1',
  'https://testnet-aggregator-walrus.kiliglab.io/v1',
  // Staketab has CORS issues - put it last as fallback
  'https://wal-aggregator-testnet.staketab.org/v1',
] as const;

// Legacy single URL exports (uses first in array)
export const WALRUS_PUBLISHER_URL = WALRUS_PUBLISHERS[0];
export const WALRUS_AGGREGATOR_URL = WALRUS_AGGREGATORS[0];

// Messaging & Forum Constants
// Conversation Types
export const CONVERSATION_TYPE = {
  DIRECT: 0,
  GROUP: 1,
} as const;

export const CONVERSATION_TYPE_LABELS = {
  [CONVERSATION_TYPE.DIRECT]: 'Direct Message',
  [CONVERSATION_TYPE.GROUP]: 'Group Chat',
} as const;

// Message Status
export const MESSAGE_STATUS = {
  SENT: 0,
  READ: 1,
  DELETED: 2,
} as const;

export const MESSAGE_STATUS_LABELS = {
  [MESSAGE_STATUS.SENT]: 'Sent',
  [MESSAGE_STATUS.READ]: 'Read',
  [MESSAGE_STATUS.DELETED]: 'Deleted',
} as const;

// Forum Categories
export const FORUM_CATEGORY = {
  EDUCATION: 0,
  DISCLOSED_VULNS: 1,
  PLATFORM_GOVERNANCE: 2,
  TOOLS_RESOURCES: 3,
  CAREERS: 4,
  GENERAL: 5,
} as const;

export const FORUM_CATEGORY_LABELS = {
  [FORUM_CATEGORY.EDUCATION]: 'Education & Learning',
  [FORUM_CATEGORY.DISCLOSED_VULNS]: 'Disclosed Vulnerabilities',
  [FORUM_CATEGORY.PLATFORM_GOVERNANCE]: 'Platform Governance',
  [FORUM_CATEGORY.TOOLS_RESOURCES]: 'Tools & Resources',
  [FORUM_CATEGORY.CAREERS]: 'Careers & Jobs',
  [FORUM_CATEGORY.GENERAL]: 'General Discussion',
} as const;

// Post Status
export const POST_STATUS = {
  ACTIVE: 0,
  LOCKED: 1,
  DELETED: 2,
  PINNED: 3,
} as const;

export const POST_STATUS_LABELS = {
  [POST_STATUS.ACTIVE]: 'Active',
  [POST_STATUS.LOCKED]: 'Locked',
  [POST_STATUS.DELETED]: 'Deleted',
  [POST_STATUS.PINNED]: 'Pinned',
} as const;

// Error messages
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet first',
  INSUFFICIENT_BALANCE: 'Insufficient balance',
  TRANSACTION_FAILED: 'Transaction failed',
  WALRUS_UPLOAD_FAILED: 'Failed to upload to Walrus',
  INVALID_INPUT: 'Invalid input provided',
} as const;
