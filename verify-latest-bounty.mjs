#!/usr/bin/env node
import { SuiClient } from '@mysten/sui/client';

const TX_DIGEST = '7LLoQ3UpHE2cfwmoiyY4VNFx24wkoZyVUppFU6wrqPSi';
const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

async function checkTx() {
  const tx = await client.getTransactionBlock({
    digest: TX_DIGEST,
    options: {
      showEffects: true,
      showObjectChanges: true,
      showEvents: true,
    }
  });

  console.log('✅ Transaction Status:', tx.effects?.status?.status);

  if (tx.effects?.status?.status === 'failure') {
    console.log('\n❌ Error:', tx.effects.status.error);
  } else {
    console.log('\n📦 Created Objects:');
    const created = tx.objectChanges?.filter(c => c.type === 'created') || [];

    for (const obj of created) {
      if (obj.type === 'created') {
        console.log(`  ${obj.objectId}`);
        console.log(`    Type: ${obj.objectType}`);

        // Check package ID from object type
        const packageId = obj.objectType?.split('::')[0];
        console.log(`    Package ID: ${packageId}`);

        if (packageId === '0x0884f90474a88b383dae63b1494634f1ea8057cf5eee2ff13e082634740eb5fb') {
          console.log('    ✅ Using V2 package (CORRECT)');
        } else if (packageId === '0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802') {
          console.log('    ❌ Using V1 package (WRONG - old version)');
        }
        console.log('');
      }
    }

    console.log('📢 Events:');
    if (tx.events && tx.events.length > 0) {
      for (const event of tx.events) {
        console.log(`  Type: ${event.type}`);
        console.log(`  Data:`, JSON.stringify(event.parsedJson, null, 2));
      }
    } else {
      console.log('  No events emitted');
    }
  }

  console.log(`\nView on Explorer: https://testnet.suivision.xyz/txblock/${TX_DIGEST}`);
}

checkTx();
