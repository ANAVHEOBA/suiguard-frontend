#!/usr/bin/env node
/**
 * Query Sui Testnet to find shared object IDs from SuiGuard deployment
 */

import { SuiClient } from '@mysten/sui/client';

const MAIN_PACKAGE = '0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802';
const COMMS_PACKAGE = '0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a';

const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

console.log('🔍 Searching for SuiGuard shared objects on Testnet...\n');

async function findSharedObjects() {
  try {
    // Query owned objects by the deployer to find shared objects
    console.log('📦 Querying Main Package:', MAIN_PACKAGE);

    // Get package object to find the publish transaction
    const mainPkg = await client.getObject({
      id: MAIN_PACKAGE,
      options: { showPreviousTransaction: true }
    });

    console.log('Previous Transaction:', mainPkg.data?.previousTransaction);

    if (mainPkg.data?.previousTransaction) {
      const tx = await client.getTransactionBlock({
        digest: mainPkg.data.previousTransaction,
        options: {
          showEffects: true,
          showObjectChanges: true,
        }
      });

      console.log('\n📋 Created Objects from Main Package:');
      const created = tx.objectChanges?.filter(c => c.type === 'created') || [];

      for (const obj of created) {
        if (obj.type === 'created') {
          const objectType = obj.objectType || '';
          console.log(`  ${obj.objectId}`);
          console.log(`    Type: ${objectType}`);
          console.log(`    Owner: ${JSON.stringify(obj.owner)}`);
          console.log('');
        }
      }
    }

    // Query communications package
    console.log('\n📦 Querying Communications Package:', COMMS_PACKAGE);

    const commsPkg = await client.getObject({
      id: COMMS_PACKAGE,
      options: { showPreviousTransaction: true }
    });

    console.log('Previous Transaction:', commsPkg.data?.previousTransaction);

    if (commsPkg.data?.previousTransaction) {
      const tx = await client.getTransactionBlock({
        digest: commsPkg.data.previousTransaction,
        options: {
          showEffects: true,
          showObjectChanges: true,
        }
      });

      console.log('\n📋 Created Objects from Communications Package:');
      const created = tx.objectChanges?.filter(c => c.type === 'created') || [];

      for (const obj of created) {
        if (obj.type === 'created') {
          const objectType = obj.objectType || '';
          console.log(`  ${obj.objectId}`);
          console.log(`    Type: ${objectType}`);
          console.log(`    Owner: ${JSON.stringify(obj.owner)}`);
          console.log('');
        }
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Try viewing the package on Sui Explorer:');
    console.log(`   Main: https://testnet.suivision.xyz/package/${MAIN_PACKAGE}`);
    console.log(`   Comms: https://testnet.suivision.xyz/package/${COMMS_PACKAGE}`);
  }
}

findSharedObjects();
