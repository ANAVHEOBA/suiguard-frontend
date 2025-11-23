#!/usr/bin/env node
import { SuiClient } from '@mysten/sui/client';

const TX_DIGEST = 'FkRFzsY4jak4oZiG3F5rwZMy6MJwcfz6PURsRuNos8kS';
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
