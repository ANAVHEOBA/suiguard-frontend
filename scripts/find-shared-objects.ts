#!/usr/bin/env tsx
/**
 * Script to find shared object IDs from deployed SuiGuard packages
 *
 * Usage:
 *   npm install -g tsx
 *   tsx scripts/find-shared-objects.ts
 *
 * This script queries the Sui blockchain to find the shared objects
 * created during package initialization.
 */

import { SuiClient } from '@mysten/sui/client';

// Package IDs (Testnet)
const MAIN_PACKAGE_ID = '0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802';
const COMMS_PACKAGE_ID = '0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a';

// Testnet client
const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

// Expected shared object types
const EXPECTED_TYPES = {
  main: [
    'bounty_registry::ProgramRegistry',
    'triage_types::TriageRegistry',
    'duplicate_registry::DuplicateRegistry',
    'nautilus_registry::EnclaveRegistry',
    'statistics_types::Leaderboard',
    'archive_types::ArchiveRegistry',
    'statistics_types::PlatformStatistics',
  ],
  comms: [
    'messaging_types::ConversationRegistry',
    'forum_types::ForumRegistry',
    'forum_types::VoteRecord',
  ],
};

async function findSharedObjects() {
  console.log('🔍 Searching for SuiGuard shared objects on Testnet...\n');

  try {
    // Query main package objects
    console.log('📦 Main Package:', MAIN_PACKAGE_ID);
    console.log('Querying created objects...\n');

    const mainObjects = await queryPackageObjects(MAIN_PACKAGE_ID, 'main');

    console.log('\n📦 Communications Package:', COMMS_PACKAGE_ID);
    console.log('Querying created objects...\n');

    const commsObjects = await queryPackageObjects(COMMS_PACKAGE_ID, 'comms');

    // Generate constants.ts code
    console.log('\n' + '='.repeat(80));
    console.log('✅ Copy and paste this into src/lib/constants.ts:');
    console.log('='.repeat(80) + '\n');

    generateConstantsCode(mainObjects, commsObjects);

  } catch (error) {
    console.error('❌ Error finding shared objects:', error);
    console.log('\n⚠️  Alternative method:');
    console.log('1. View package on Sui Explorer:');
    console.log(`   https://testnet.suivision.xyz/package/${MAIN_PACKAGE_ID}`);
    console.log('2. Look for created objects in the initialization transaction');
    console.log('3. Identify objects by their type (e.g., ProgramRegistry, TriageRegistry)');
  }
}

async function queryPackageObjects(packageId: string, packageType: 'main' | 'comms') {
  const objects: Record<string, string> = {};

  try {
    // Query all objects with types from this package
    // Note: This is a simplified approach. In reality, you might need to:
    // 1. Query the package publish transaction
    // 2. Get created objects from that transaction
    // 3. Filter for shared objects

    // For now, we'll provide instructions for manual lookup
    console.log(`⚠️  Automatic object discovery not yet implemented.`);
    console.log(`Please use one of these methods:\n`);

    console.log('Method 1: Sui Explorer');
    console.log(`  Visit: https://testnet.suivision.xyz/package/${packageId}`);
    console.log(`  Look for initialization transaction and created objects\n`);

    console.log('Method 2: Sui CLI');
    console.log(`  sui client objects --json | jq '.[] | select(.data.content.type | contains("${packageId.slice(0, 20)}"))'`);
    console.log('');

    console.log('Method 3: First Transaction');
    console.log('  Try making a test transaction - the error will show required object IDs\n');

    const expectedTypes = packageType === 'main' ? EXPECTED_TYPES.main : EXPECTED_TYPES.comms;
    console.log('Expected object types:');
    expectedTypes.forEach(type => {
      console.log(`  - ${type}`);
    });

  } catch (error) {
    console.error(`Error querying ${packageType} package:`, error);
  }

  return objects;
}

function generateConstantsCode(mainObjects: Record<string, string>, commsObjects: Record<string, string>) {
  console.log(`// Main Package Shared Objects`);
  console.log(`export const SHARED_OBJECTS = {`);
  console.log(`  BOUNTY_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard::bounty_registry::ProgramRegistry`);
  console.log(`  TRIAGE_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard::triage_types::TriageRegistry`);
  console.log(`  DUPLICATE_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard::duplicate_registry::DuplicateRegistry`);
  console.log(`  NAUTILUS_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard::nautilus_registry::EnclaveRegistry`);
  console.log(`  LEADERBOARD: 'TODO_REPLACE_ME', // Type: suiguard::statistics_types::Leaderboard`);
  console.log(`  ARCHIVE_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard::archive_types::ArchiveRegistry`);
  console.log(`  PLATFORM_STATISTICS: 'TODO_REPLACE_ME', // Type: suiguard::statistics_types::PlatformStatistics`);
  console.log(`} as const;\n`);

  console.log(`// Communications Package Shared Objects`);
  console.log(`export const COMMS_SHARED_OBJECTS = {`);
  console.log(`  CONVERSATION_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard_communications::messaging_types::ConversationRegistry`);
  console.log(`  FORUM_REGISTRY: 'TODO_REPLACE_ME', // Type: suiguard_communications::forum_types::ForumRegistry`);
  console.log(`  VOTE_RECORD: 'TODO_REPLACE_ME', // Type: suiguard_communications::forum_types::VoteRecord`);
  console.log(`} as const;\n`);

  console.log('⚠️  Note: Replace TODO_REPLACE_ME with actual object IDs');
  console.log('Find them using Sui Explorer or the methods shown above.\n');
}

// Run the script
findSharedObjects().catch(console.error);
