# SuiGuard Scripts

Helper scripts for SuiGuard frontend development and deployment.

## find-shared-objects.ts

Helps you find the shared object IDs needed for the frontend configuration.

### Usage

```bash
# Install tsx globally (if not already installed)
npm install -g tsx

# Run the script
tsx scripts/find-shared-objects.ts
```

### What it does

The script provides instructions for finding shared object IDs from the deployed SuiGuard packages on Testnet. It shows:

1. **Sui Explorer links** to view the packages
2. **CLI commands** to query objects
3. **Expected object types** to look for
4. **Template code** ready to paste into `src/lib/constants.ts`

### Manual Methods

If the script doesn't work, use one of these manual methods:

#### Method 1: Sui Explorer (Easiest)

1. Visit the package on Sui Explorer:
   - Main: https://testnet.suivision.xyz/package/0x8feb35e2c1f3835a795d9d227cfd2b08042c4118b437b53a183037fee974f802
   - Comms: https://testnet.suivision.xyz/package/0xd39ed27538e866ae51985701e88417b70bea9756bab5d59c622083db84bda80a

2. Look for the package initialization (publish) transaction

3. In the transaction details, find the "Created Objects" section

4. Match object types to the expected shared objects:
   - `ProgramRegistry` → BOUNTY_REGISTRY
   - `TriageRegistry` → TRIAGE_REGISTRY
   - `DuplicateRegistry` → DUPLICATE_REGISTRY
   - etc.

#### Method 2: First Transaction

1. Try to create a bounty or submit a report through the frontend

2. The transaction will fail with an error showing the expected object IDs

3. Copy those IDs into `src/lib/constants.ts`

#### Method 3: Contact Deployer

Ask the person who deployed the contracts for the shared object IDs from the deployment transaction.

## Future Scripts

Additional scripts that could be helpful:

- `check-config.ts` - Validate that all constants are set correctly
- `test-connection.ts` - Test connection to Sui Testnet
- `fund-account.ts` - Request SUI from testnet faucet
- `deploy-verify.ts` - Verify contract deployment and ABI compatibility
