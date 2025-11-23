/**
 * Automated Sui Devnet Faucet Request Script
 *
 * Requests testnet SUI from the Sui devnet faucet API
 * Makes multiple requests with delays to accumulate the target amount
 */

const FAUCET_URL = 'https://faucet.devnet.sui.io/gas';
const WALLET_ADDRESS = '0xec3fabea8717325a83d42656e54398fdfefb2fc2f697df1f0f0afc83d9310fad';
const TARGET_SUI = 2000;
const DELAY_BETWEEN_REQUESTS = 3000; // 3 seconds between requests
const MAX_REQUESTS = 20; // Safety limit

interface FaucetResponse {
  transferred_gas_objects: Array<{
    amount: number;
    id: string;
    transfer_tx_digest: string;
  }>;
  error?: string;
}

async function requestFaucet(address: string): Promise<FaucetResponse | null> {
  try {
    const response = await fetch(FAUCET_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        FixedAmountRequest: {
          recipient: address,
        },
      }),
    });

    if (!response.ok) {
      console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Request failed:', error);
    return null;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('🚀 Sui Devnet Faucet Auto-Request Script\n');
  console.log(`📍 Wallet: ${WALLET_ADDRESS}`);
  console.log(`🎯 Target: ${TARGET_SUI} SUI`);
  console.log(`⏱️  Delay: ${DELAY_BETWEEN_REQUESTS / 1000}s between requests\n`);
  console.log('Starting requests...\n');

  let totalReceived = 0;
  let successfulRequests = 0;
  let failedRequests = 0;

  for (let i = 0; i < MAX_REQUESTS; i++) {
    console.log(`\n📤 Request ${i + 1}/${MAX_REQUESTS}...`);

    const result = await requestFaucet(WALLET_ADDRESS);

    if (result && result.transferred_gas_objects) {
      const amountInMIST = result.transferred_gas_objects.reduce(
        (sum, obj) => sum + obj.amount,
        0
      );
      const amountInSUI = amountInMIST / 1_000_000_000;

      totalReceived += amountInSUI;
      successfulRequests++;

      console.log(`✅ Success! Received: ${amountInSUI} SUI`);
      console.log(`📊 Total received: ${totalReceived.toFixed(2)} SUI`);
      console.log(
        `🔗 Transaction: https://suiscan.xyz/devnet/tx/${result.transferred_gas_objects[0].transfer_tx_digest}`
      );

      if (totalReceived >= TARGET_SUI) {
        console.log(`\n🎉 Target reached! Total: ${totalReceived.toFixed(2)} SUI`);
        break;
      }
    } else {
      failedRequests++;
      console.log(`❌ Failed (might be rate limited)`);

      if (result?.error) {
        console.log(`Error: ${result.error}`);
      }
    }

    // Wait before next request (except on last iteration)
    if (i < MAX_REQUESTS - 1 && totalReceived < TARGET_SUI) {
      console.log(`⏳ Waiting ${DELAY_BETWEEN_REQUESTS / 1000}s before next request...`);
      await sleep(DELAY_BETWEEN_REQUESTS);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('📈 Summary:');
  console.log(`✅ Successful requests: ${successfulRequests}`);
  console.log(`❌ Failed requests: ${failedRequests}`);
  console.log(`💰 Total SUI received: ${totalReceived.toFixed(2)} SUI`);
  console.log(`🎯 Target: ${TARGET_SUI} SUI (${totalReceived >= TARGET_SUI ? 'REACHED ✓' : 'NOT REACHED ✗'})`);
  console.log('='.repeat(50));

  if (totalReceived < TARGET_SUI) {
    console.log(
      `\n⚠️  Note: Only received ${totalReceived.toFixed(2)} SUI. You may need to:`
    );
    console.log('   1. Wait a few minutes and run the script again');
    console.log('   2. Request more from Discord: https://discord.gg/sui (#devnet-faucet)');
    console.log(`   3. Use command: !faucet ${WALLET_ADDRESS}`);
  } else {
    console.log('\n✅ You now have enough SUI to create bounties!');
    console.log('🔗 Check your balance at: http://localhost:3000/bounties/create');
  }
}

main().catch(console.error);
