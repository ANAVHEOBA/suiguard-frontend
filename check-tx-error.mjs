#!/usr/bin/env node
import { SuiClient } from '@mysten/sui/client';

const TX_DIGEST = 'DrzYKq8k7WtGTDTWMCsuiwCChR3kC44xUsKL2PELmEuA';
const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

async function checkError() {
  const tx = await client.getTransactionBlock({
    digest: TX_DIGEST,
    options: {
      showEffects: true,
      showInput: true,
    }
  });

  console.log('❌ Transaction Failed!\n');
  console.log('Status:', tx.effects?.status);
  console.log('\nError Details:', tx.effects?.status?.error);
  console.log('\nGas Used:', tx.effects?.gasUsed);

  // View on explorer
  console.log(`\nView on Explorer: https://testnet.suivision.xyz/txblock/${TX_DIGEST}`);
}

checkError();
