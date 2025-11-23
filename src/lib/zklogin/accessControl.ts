// Optional: Access Control for zkLogin
// Add this if you want to restrict who can use the platform

/**
 * Allowlist of email addresses or domains that can access the platform
 */
const ALLOWED_EMAILS = [
  'user1@example.com',
  'user2@example.com',
  // Add more emails here
];

const ALLOWED_DOMAINS = [
  '@yourcompany.com',
  '@trusted-partner.com',
  // Add domains here
];

/**
 * Check if a user is allowed to access the platform
 * Call this after OAuth login to validate access
 */
export function isUserAllowed(jwt: string): { allowed: boolean; reason?: string } {
  try {
    // Decode JWT to get user info
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    const email = payload.email;

    if (!email) {
      return { allowed: false, reason: 'No email found in authentication' };
    }

    // Check if email is in allowlist
    if (ALLOWED_EMAILS.includes(email)) {
      return { allowed: true };
    }

    // Check if email domain is allowed
    const emailDomain = '@' + email.split('@')[1];
    if (ALLOWED_DOMAINS.includes(emailDomain)) {
      return { allowed: true };
    }

    return {
      allowed: false,
      reason: 'Your email is not authorized to access this platform. Please contact support.'
    };
  } catch (error) {
    return { allowed: false, reason: 'Invalid authentication token' };
  }
}

/**
 * Alternative: Check against on-chain registry of allowed addresses
 */
export async function isAddressAllowed(zkAddress: string): Promise<boolean> {
  // TODO: Query your smart contract's allowlist
  // Example:
  // const result = await suiClient.getObject({ id: ALLOWLIST_REGISTRY });
  // return result.data.allowedAddresses.includes(zkAddress);

  return true; // For now, allow all
}
