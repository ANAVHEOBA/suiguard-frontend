#!/bin/bash

# Automated Sui Faucet Request Script
# Uses Sui CLI to request testnet SUI multiple times

WALLET="0xec3fabea8717325a83d42656e54398fdfefb2fc2f697df1f0f0afc83d9310fad"
TARGET_REQUESTS=20
DELAY=5  # seconds between requests

echo "🚀 Requesting testnet SUI from faucet..."
echo "📍 Wallet: $WALLET"
echo "🎯 Making $TARGET_REQUESTS requests"
echo ""

SUCCESS=0
FAILED=0

for i in $(seq 1 $TARGET_REQUESTS); do
  echo "📤 Request $i/$TARGET_REQUESTS..."

  if sui client faucet --address "$WALLET" 2>&1 | grep -q "successful"; then
    echo "✅ Success!"
    ((SUCCESS++))
  else
    echo "❌ Failed"
    ((FAILED++))
  fi

  # Wait before next request (except on last iteration)
  if [ $i -lt $TARGET_REQUESTS ]; then
    echo "⏳ Waiting ${DELAY}s..."
    sleep $DELAY
  fi
  echo ""
done

echo "=================================================="
echo "📈 Summary:"
echo "✅ Successful requests: $SUCCESS"
echo "❌ Failed requests: $FAILED"
echo "=================================================="
echo ""
echo "💰 Check your balance with:"
echo "   sui client gas"
echo ""
echo "🔗 Or visit: http://localhost:3000/bounties/create"
