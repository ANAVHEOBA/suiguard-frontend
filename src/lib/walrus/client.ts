// Walrus decentralized storage integration

import { WALRUS_PUBLISHERS, WALRUS_AGGREGATORS } from '../constants';
import { BountyProgramDetails } from '../sui/types';


/**
 * Upload content to Walrus storage with automatic publisher rotation
 * Tries multiple publishers from the pool, rotating to next one if rate-limited
 * @param content - Object to store (will be JSON stringified)
 * @param epochs - Number of epochs to store (default: 5)
 * @returns Uint8Array of the blob ID
 */
export async function uploadToWalrus(
  content: any,
  epochs: number = 5
): Promise<Uint8Array> {
  // Convert content to JSON string
  const jsonContent = JSON.stringify(content);

  let lastError: Error | null = null;
  const errors: { publisher: string; error: string }[] = [];

  // Try each publisher in the pool
  for (let i = 0; i < WALRUS_PUBLISHERS.length; i++) {
    const publisherUrl = WALRUS_PUBLISHERS[i];
    const url = `${publisherUrl}?epochs=${epochs}`;

    // Extract publisher name for logging
    const publisherName = publisherUrl.split('//')[1]?.split('/')[0] || publisherUrl;

    try {
      console.log(`[${i + 1}/${WALRUS_PUBLISHERS.length}] Trying publisher: ${publisherName}`);

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/octet-stream',
        },
        body: jsonContent,
      });

      if (!response.ok) {
        const errorText = await response.text();

        // If rate limited, try next publisher
        if (response.status === 429) {
          const errorMsg = `Rate limited (429): ${errorText || 'too many requests'}`;
          console.warn(`❌ ${publisherName}: ${errorMsg}`);
          errors.push({ publisher: publisherName, error: errorMsg });
          lastError = new Error(errorMsg);
          continue; // Try next publisher
        }

        // Other errors - try next publisher
        const errorMsg = `Upload failed (${response.status}): ${errorText || response.statusText}`;
        console.warn(`❌ ${publisherName}: ${errorMsg}`);
        errors.push({ publisher: publisherName, error: errorMsg });
        lastError = new Error(errorMsg);
        continue;
      }

      const result = await response.json();

      // Extract blob ID from response
      const blobId = result.newlyCreated?.blobObject?.blobId ||
                     result.alreadyCertified?.blobId ||
                     result.blobId;

      if (!blobId) {
        console.error('Walrus response:', result);
        const errorMsg = 'No blob ID returned';
        errors.push({ publisher: publisherName, error: errorMsg });
        lastError = new Error(errorMsg);
        continue;
      }

      console.log(`✅ Successfully uploaded to ${publisherName}`);
      console.log(`📦 Blob ID: ${blobId}`);

      // Convert blob ID string to Uint8Array
      return new TextEncoder().encode(blobId);

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`❌ ${publisherName}: ${errorMsg}`);
      errors.push({ publisher: publisherName, error: errorMsg });
      lastError = error instanceof Error ? error : new Error('Failed to upload to Walrus storage');
    }
  }

  // All publishers exhausted
  console.error('❌ All Walrus publishers failed:');
  errors.forEach(({ publisher, error }) => {
    console.error(`  - ${publisher}: ${error}`);
  });

  throw new Error(
    `Failed to upload to Walrus after trying ${WALRUS_PUBLISHERS.length} publishers. ` +
    `Last error: ${lastError?.message || 'Unknown error'}`
  );
}

/**
 * Download content from Walrus storage with automatic aggregator rotation
 * Tries multiple aggregators from the pool
 * @param blobId - Uint8Array or number array of blob ID
 * @returns Parsed JSON content
 */
export async function downloadFromWalrus<T = any>(
  blobId: Uint8Array | number[]
): Promise<T> {
  // Convert Uint8Array or number array to string
  const blobIdString = new TextDecoder().decode(
    blobId instanceof Uint8Array ? blobId : new Uint8Array(blobId)
  );

  let lastError: Error | null = null;

  // Try each aggregator in the pool
  for (let i = 0; i < WALRUS_AGGREGATORS.length; i++) {
    const aggregatorUrl = WALRUS_AGGREGATORS[i];
    const url = `${aggregatorUrl}/blobs/${blobIdString}`;
    const aggregatorName = aggregatorUrl.split('//')[1]?.split('/')[0] || aggregatorUrl;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`❌ ${aggregatorName}: Download failed (${response.status})`);
        lastError = new Error(`Walrus download failed (${response.status}): ${errorText || response.statusText}`);
        continue; // Try next aggregator
      }

      // Parse and return JSON content
      const text = await response.text();
      console.log(`✅ Downloaded from ${aggregatorName}`);
      return JSON.parse(text) as T;

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`❌ ${aggregatorName}: ${errorMsg}`);
      lastError = error instanceof Error ? error : new Error('Failed to download from Walrus storage');
    }
  }

  // All aggregators exhausted
  console.error('Failed to download from Walrus after trying all aggregators');
  throw lastError || new Error('Failed to download from Walrus storage');
}

/**
 * Upload bounty program details to Walrus
 * @param details - Bounty program details object
 * @returns Uint8Array of the blob ID
 */
export async function uploadBountyDetails(
  details: BountyProgramDetails
): Promise<Uint8Array> {
  return uploadToWalrus(details);
}

/**
 * Download bounty program details from Walrus
 * @param blobId - Blob ID as Uint8Array or number array
 * @returns Bounty program details
 */
export async function downloadBountyDetails(
  blobId: Uint8Array | number[]
): Promise<BountyProgramDetails> {
  return downloadFromWalrus<BountyProgramDetails>(blobId);
}

/**
 * Validate that a blob ID has the correct format
 * @param blobId - Blob ID to validate
 * @returns true if valid
 */
export function validateBlobId(blobId: Uint8Array | number[]): boolean {
  const length = blobId.length;
  return length >= 32 && length <= 66; // As per smart contract validation
}
