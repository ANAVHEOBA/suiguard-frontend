// Query functions for fetching data from Sui blockchain

import { SuiClient } from '@mysten/sui/client';
import { SHARED_OBJECTS, PACKAGE_ID, toSUI, NETWORK } from '../constants';
import { downloadFromWalrus } from '../walrus/client';
import { BountyProgramDetails } from './types';

// Initialize Sui client using network from constants
const suiClient = new SuiClient({
  url: NETWORK === 'testnet'
    ? 'https://fullnode.testnet.sui.io:443'
    : 'https://fullnode.devnet.sui.io:443'
});

/**
 * Bounty Program structure from on-chain data
 */
export interface BountyProgram {
  id: string;
  name: string;
  description: string;
  owner: string;
  escrowBalance: number; // in SUI
  criticalAmount: number;
  highAmount: number;
  mediumAmount: number;
  lowAmount: number;
  informationalAmount: number;
  walrusBlobId: Uint8Array;
  status: boolean; // true = active, false = paused
  createdAt: number;
  durationDays: number;
  expiresAt: number;
  totalReports: number;
  totalPaid: number;
}

/**
 * Fetch all bounty programs from the registry
 */
export async function fetchBountyPrograms(): Promise<BountyProgram[]> {
  try {
    // Get the BountyRegistry object
    const registryObject = await suiClient.getObject({
      id: SHARED_OBJECTS.BOUNTY_REGISTRY,
      options: {
        showContent: true,
        showType: true,
      },
    });

    if (!registryObject.data?.content || registryObject.data.content.dataType !== 'moveObject') {
      console.warn('Bounty registry not found or invalid - this is normal if no bounties have been created yet');
      return [];
    }

    const fields = registryObject.data.content.fields as any;

    // Get dynamic fields (the programs table)
    const dynamicFields = await suiClient.getDynamicFields({
      parentId: SHARED_OBJECTS.BOUNTY_REGISTRY,
    });

    console.log('Registry fields:', fields);
    console.log('Dynamic fields:', dynamicFields);

    // If no programs yet, check if there's a programs field
    if (fields.programs && fields.programs.fields) {
      // Get programs from the Table
      const programsTableId = fields.programs.fields.id.id;

      const programsDynamicFields = await suiClient.getDynamicFields({
        parentId: programsTableId,
      });

      console.log('Programs table dynamic fields:', programsDynamicFields);

      // Fetch each program
      const programs: BountyProgram[] = [];
      for (const field of programsDynamicFields.data) {
        try {
          // First get the table entry
          const tableEntry = await suiClient.getDynamicFieldObject({
            parentId: programsTableId,
            name: field.name,
          });

          console.log('Table entry:', tableEntry);

          if (tableEntry.data?.content && tableEntry.data.content.dataType === 'moveObject') {
            const entryFields = (tableEntry.data.content as any).fields;

            // The 'name' field contains the actual program ID
            const programId = entryFields.name;

            console.log('Fetching program with ID:', programId);

            // Now fetch the actual program object
            const actualProgram = await suiClient.getObject({
              id: programId,
              options: {
                showContent: true,
                showType: true,
              },
            });

            console.log('Actual program object:', actualProgram);

            if (actualProgram.data?.content && actualProgram.data.content.dataType === 'moveObject') {
              const programFields = (actualProgram.data.content as any).fields;
              console.log('Program fields to parse:', programFields);

              const parsed = parseBountyProgram(programFields, programId);
              console.log('Parsed program:', parsed);

              programs.push(parsed);
            }
          }
        } catch (error) {
          console.error('Error fetching program:', error);
        }
      }

      return programs;
    }

    return [];
  } catch (error) {
    console.error('Error fetching bounty programs:', error);
    // Return empty array instead of throwing - this allows the UI to show empty state
    return [];
  }
}

/**
 * Fetch a single bounty program by ID
 */
export async function fetchBountyProgram(programId: string): Promise<BountyProgram | null> {
  try {
    const programObject = await suiClient.getObject({
      id: programId,
      options: {
        showContent: true,
        showType: true,
      },
    });

    if (!programObject.data?.content || programObject.data.content.dataType !== 'moveObject') {
      return null;
    }

    const fields = (programObject.data.content as any).fields;
    return parseBountyProgram(fields, programId);
  } catch (error) {
    console.error('Error fetching bounty program:', error);
    return null;
  }
}

/**
 * Parse raw bounty program fields into BountyProgram interface
 */
function parseBountyProgram(fields: any, programId: string): BountyProgram {
  // Parse severity tiers from VecMap
  const severityTiers = fields.severity_tiers?.fields?.contents || [];
  const getTierAmount = (key: number): number => {
    const entry = severityTiers.find((e: any) => e.fields.key === key);
    return entry ? toSUI(entry.fields.value) : 0;
  };

  // Calculate duration from timestamps
  const createdAt = Number(fields.created_at || 0);
  const expiresAt = Number(fields.expires_at || 0);
  const durationDays = createdAt > 0 ? Math.round((expiresAt - createdAt) / (24 * 60 * 60 * 1000)) : 0;

  return {
    id: programId,
    name: decodeVectorU8(fields.name),
    description: decodeVectorU8(fields.description),
    owner: fields.project_owner,
    escrowBalance: toSUI(fields.total_escrow || 0),
    criticalAmount: getTierAmount(0), // CRITICAL = 0
    highAmount: getTierAmount(1),      // HIGH = 1
    mediumAmount: getTierAmount(2),    // MEDIUM = 2
    lowAmount: getTierAmount(3),       // LOW = 3
    informationalAmount: getTierAmount(4), // INFORMATIONAL = 4
    walrusBlobId: new Uint8Array(fields.walrus_blob_id),
    status: fields.active,
    createdAt,
    durationDays,
    expiresAt,
    totalReports: Number(fields.total_reports_submitted || 0),
    totalPaid: toSUI(fields.total_payouts_made || 0),
  };
}

/**
 * Fetch full bounty program details from Walrus
 */
export async function fetchBountyProgramDetails(
  walrusBlobId: Uint8Array
): Promise<BountyProgramDetails> {
  try {
    const details = await downloadFromWalrus<BountyProgramDetails>(walrusBlobId);
    return details;
  } catch (error) {
    console.error('Error fetching bounty details from Walrus:', error);
    throw error;
  }
}

/**
 * Helper to decode vector<u8> to string
 */
function decodeVectorU8(vector: number[] | Uint8Array): string {
  const bytes = vector instanceof Uint8Array ? vector : new Uint8Array(vector);
  return new TextDecoder().decode(bytes);
}

/**
 * Get bounty program statistics
 */
export async function fetchBountyStats() {
  try {
    const programs = await fetchBountyPrograms();

    const totalPrograms = programs.length;
    const activePrograms = programs.filter(p => p.status).length;
    const totalEscrow = programs.reduce((sum, p) => sum + p.escrowBalance, 0);
    const totalPaid = programs.reduce((sum, p) => sum + p.totalPaid, 0);

    return {
      totalPrograms,
      activePrograms,
      totalEscrow,
      totalPaid,
    };
  } catch (error) {
    console.error('Error fetching bounty stats:', error);
    return {
      totalPrograms: 0,
      activePrograms: 0,
      totalEscrow: 0,
      totalPaid: 0,
    };
  }
}
