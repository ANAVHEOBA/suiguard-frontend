#!/bin/bash

# Script to request SUI from devnet faucet
# Usage: ./request-sui-faucet.sh [target_amount] [address]

TARGET_AMOUNT=${1:-2000}  # Default to 2000 SUI
ADDRESS=$2

echo "🚰 SUI Devnet Faucet Request Script"
echo "===================================="

# Check if address is provided, otherwise use active address
if [ -z "$ADDRESS" ]; then
    echo "No address provided, using active address..."
    ADDRESS=$(sui client active-address 2>&1 | grep -v warning | head -1)
    echo "Active address: $ADDRESS"
fi

# Get current balance
echo ""
echo "Checking current balance..."
CURRENT_BALANCE=$(sui client balance $ADDRESS 2>&1 | grep "Sui" | awk '{print $4}' | cut -d'.' -f1)

if [ -z "$CURRENT_BALANCE" ]; then
    CURRENT_BALANCE=0
fi

echo "Current balance: $CURRENT_BALANCE SUI"
echo "Target balance: $TARGET_AMOUNT SUI"

# Calculate how many requests we need (each request gives 10 SUI)
SUI_NEEDED=$((TARGET_AMOUNT - CURRENT_BALANCE))

if [ $SUI_NEEDED -le 0 ]; then
    echo "✅ You already have enough SUI!"
    exit 0
fi

REQUESTS_NEEDED=$((SUI_NEEDED / 10 + 1))

echo "Need approximately $REQUESTS_NEEDED requests to reach target"
echo ""

# Request SUI in a loop
SUCCESS_COUNT=0
FAIL_COUNT=0

for i in $(seq 1 $REQUESTS_NEEDED); do
    echo "[$i/$REQUESTS_NEEDED] Requesting SUI from faucet..."

    if [ -z "$ADDRESS" ]; then
        RESULT=$(sui client faucet 2>&1)
    else
        RESULT=$(sui client faucet --address $ADDRESS 2>&1)
    fi

    if echo "$RESULT" | grep -q "successful"; then
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
        echo "✅ Request successful ($SUCCESS_COUNT/$REQUESTS_NEEDED)"
    else
        FAIL_COUNT=$((FAIL_COUNT + 1))
        echo "❌ Request failed: $RESULT"

        # Check if we hit rate limit
        if echo "$RESULT" | grep -q -i "rate\|limit\|too many"; then
            echo "⏳ Rate limited. Waiting 60 seconds..."
            sleep 60
        fi
    fi

    # Wait between requests to avoid rate limiting
    if [ $i -lt $REQUESTS_NEEDED ]; then
        echo "Waiting 5 seconds before next request..."
        sleep 5
    fi
    echo ""
done

# Final balance check
echo "===================================="
echo "Waiting 10 seconds for final balance update..."
sleep 10

echo ""
echo "Final balance:"
sui client balance $ADDRESS 2>&1 | grep -v warning

echo ""
echo "Summary:"
echo "  ✅ Successful requests: $SUCCESS_COUNT"
echo "  ❌ Failed requests: $FAIL_COUNT"
echo ""
echo "Done! 🎉"
