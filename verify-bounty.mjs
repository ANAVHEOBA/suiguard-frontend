#!/usr/bin/env node
/**
 * Verify bounty creation on testnet
 */

import { SuiClient } from '@mysten/sui/client';

const TX_DIGEST = 'DrzYKq8k7WtGTDTWMCsuiwCChR3kC44xUsKL2PELmEuA';
const BOUNTY_REGISTRY = '0xcb7574745092e1721700b295b36c19c37300b2962c04b4c59daad7cb9335751f';

const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

console.log('🔍 Verifying bounty creation on Testnet...\n');

async function verifyBounty() {
  try {
    // Check the transaction
    console.log('📋 Transaction Digest:', TX_DIGEST);
    const tx = await client.getTransactionBlock({
      digest: TX_DIGEST,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      }
    });

    console.log('\n✅ Transaction Status:', tx.effects?.status?.status);

    // Find created bounty program
    console.log('\n📦 Created Objects:');
    const created = tx.objectChanges?.filter(c => c.type === 'created') || [];

    let bountyProgramId = null;
    for (const obj of created) {
      if (obj.type === 'created') {
        console.log(`  ${obj.objectId}`);
        console.log(`    Type: ${obj.objectType}`);
        if (obj.objectType?.includes('bounty_registry::BountyProgram')) {
          bountyProgramId = obj.objectId;
          console.log('    ⭐ THIS IS YOUR BOUNTY PROGRAM!');
        }
        console.log('');
      }
    }

    // Check events
    console.log('\n📢 Events:');
    if (tx.events && tx.events.length > 0) {
      for (const event of tx.events) {
        console.log(`  Type: ${event.type}`);
        console.log(`  Data:`, event.parsedJson);
        console.log('');
      }
    }

    // Check bounty registry
    console.log('\n🗂️  Querying Bounty Registry:', BOUNTY_REGISTRY);
    try {
      const registry = await client.getObject({
        id: BOUNTY_REGISTRY,
        options: {
          showContent: true,
          showType: true,
        }
      });

      console.log('Registry object found:', registry.data?.objectId);
      console.log('Type:', registry.data?.type);

      // Try to get dynamic fields (bounties)
      const dynamicFields = await client.getDynamicFields({
        parentId: BOUNTY_REGISTRY,
      });

      console.log(`\n📊 Total bounties in registry: ${dynamicFields.data.length}`);

      if (dynamicFields.data.length > 0) {
        console.log('\nBounties found:');
        for (const field of dynamicFields.data) {
          console.log(`  - ${field.name.value || field.objectId}`);
        }
      }

    } catch (error) {
      console.error('❌ Error querying registry:', error.message);
    }

    if (bountyProgramId) {
      console.log('\n🎯 Your Bounty Program ID:', bountyProgramId);
      console.log(`View on Explorer: https://testnet.suivision.xyz/object/${bountyProgramId}`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

verifyBounty();
