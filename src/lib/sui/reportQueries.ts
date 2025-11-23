// Query functions for fetching bug reports from Sui blockchain

import { SuiClient } from '@mysten/sui/client';
import { toSUI, NETWORK } from '../constants';
import { downloadFromWalrus } from '../walrus/client';

// Initialize Sui client using network from constants
const suiClient = new SuiClient({
  url: NETWORK === 'testnet'
    ? 'https://fullnode.testnet.sui.io:443'
    : 'https://fullnode.devnet.sui.io:443'
});

/**
 * Bug Report structure from on-chain data
 */
export interface BugReport {
  id: string;
  programId: string;
  researcher: string;
  severity: number;
  category: number;
  walrusBlobId: Uint8Array;
  sealPolicyId: Uint8Array | null;
  affectedTargets: string[];
  status: number;
  submittedAt: number;
  updatedAt: number;
  payoutAmount: number;
  payoutExecuted: boolean;
  payoutClaimed: boolean;
  duplicateOf: string | null;
}

/**
 * Report content from Walrus
 */
export interface ReportContent {
  title: string;
  description: string;
  proof_of_concept: string;
  impact: string;
  remediation: string;
}

/**
 * Fetch all reports for a bounty program
 * Note: This queries reports owned by the program or linked to it
 */
export async function fetchProgramReports(programId: string): Promise<BugReport[]> {
  try {
    // Query for all BugReport objects that reference this program
    // We'll use the objects owned by various addresses but filter by program_id

    // For now, we'll query recent objects of the BugReport type
    // In production, you'd want to use event subscriptions or indexer
    const reports: BugReport[] = [];

    // This is a simplified approach - in production you'd:
    // 1. Subscribe to BugReportSubmitted events
    // 2. Use an indexer service
    // 3. Or query dynamic fields if reports are stored in a registry

    console.log('Fetching reports for program:', programId);

    return reports;
  } catch (error) {
    console.error('Error fetching program reports:', error);
    throw error;
  }
}

/**
 * Validate if a string is a valid Sui object ID (0x followed by hex)
 */
function isValidObjectId(id: string): boolean {
  return /^0x[a-fA-F0-9]{64}$/.test(id) || /^0x[a-fA-F0-9]+$/.test(id);
}

/**
 * Fetch a single report by ID
 */
export async function fetchReport(reportId: string): Promise<BugReport | null> {
  try {
    // Validate object ID format
    if (!isValidObjectId(reportId)) {
      console.warn('Invalid report ID format:', reportId);
      return null;
    }

    const reportObject = await suiClient.getObject({
      id: reportId,
      options: {
        showContent: true,
        showType: true,
        showOwner: true,
      },
    });

    if (!reportObject.data?.content || reportObject.data.content.dataType !== 'moveObject') {
      return null;
    }

    const fields = (reportObject.data.content as any).fields;

    // Fetch payout data from dynamic fields
    let payoutData = null;
    try {
      const dynamicFields = await suiClient.getDynamicFields({
        parentId: reportId,
      });

      for (const field of dynamicFields.data) {
        const fieldName = (field.name as any).value;
        if (fieldName === 'PayoutData') {
          const payoutField = await suiClient.getDynamicFieldObject({
            parentId: reportId,
            name: field.name,
          });
          if (payoutField.data?.content && payoutField.data.content.dataType === 'moveObject') {
            payoutData = (payoutField.data.content as any).fields.value;
          }
        }
      }
    } catch (err) {
      console.log('No payout data found for report:', reportId);
    }

    return parseReport(fields, reportId, payoutData);
  } catch (error) {
    console.error('Error fetching report:', error);
    return null;
  }
}

/**
 * Parse raw report fields into BugReport interface
 */
function parseReport(fields: any, reportId: string, payoutData: any = null): BugReport {
  // Parse affected targets
  const affectedTargets = (fields.affected_targets || []).map((target: number[]) => {
    return new TextDecoder().decode(new Uint8Array(target));
  });

  // Extract payout information
  const payoutAmount = payoutData?.payout_amount ? toSUI(payoutData.payout_amount) : 0;
  const payoutExecuted = payoutData?.executed === true || payoutData?.executed === 1;
  const payoutClaimed = payoutData?.claimed === true || payoutData?.claimed === 1;

  return {
    id: reportId,
    programId: fields.program_id,
    researcher: fields.researcher,
    severity: Number(fields.severity),
    category: Number(fields.category),
    walrusBlobId: new Uint8Array(fields.walrus_blob_id),
    sealPolicyId: fields.seal_policy_id ? new Uint8Array(fields.seal_policy_id) : null,
    affectedTargets,
    status: Number(fields.status),
    submittedAt: Number(fields.submitted_at),
    updatedAt: Number(fields.updated_at || fields.submitted_at),
    payoutAmount,
    payoutExecuted,
    payoutClaimed,
    duplicateOf: fields.duplicate_of || null,
  };
}

/**
 * Fetch report content from Walrus
 */
export async function fetchReportContent(walrusBlobId: Uint8Array): Promise<ReportContent> {
  try {
    const content = await downloadFromWalrus<ReportContent>(walrusBlobId);
    return content;
  } catch (error) {
    console.error('Error fetching report content from Walrus:', error);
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
 * Query reports by researcher address
 */
export async function fetchResearcherReports(researcherAddress: string): Promise<BugReport[]> {
  try {
    // Query objects owned by the researcher
    const ownedObjects = await suiClient.getOwnedObjects({
      owner: researcherAddress,
      options: {
        showContent: true,
        showType: true,
      },
    });

    const reports: BugReport[] = [];

    for (const obj of ownedObjects.data) {
      if (obj.data?.content && obj.data.content.dataType === 'moveObject') {
        const type = obj.data.content.type;

        // Check if this is a BugReport object
        if (type.includes('::report_types::BugReport')) {
          const fields = (obj.data.content as any).fields;
          const reportId = obj.data.objectId;
          reports.push(parseReport(fields, reportId));
        }
      }
    }

    return reports;
  } catch (error) {
    console.error('Error fetching researcher reports:', error);
    throw error;
  }
}

/**
 * Get reports by status
 */
export function filterReportsByStatus(reports: BugReport[], status: number): BugReport[] {
  return reports.filter(report => report.status === status);
}

/**
 * Get reports by severity
 */
export function filterReportsBySeverity(reports: BugReport[], severity: number): BugReport[] {
  return reports.filter(report => report.severity === severity);
}

/**
 * Check if a payout is claimable by the researcher
 */
export function isPayoutClaimable(report: BugReport, userAddress: string): boolean {
  return (
    report.researcher === userAddress &&
    report.status === 2 && // ACCEPTED
    report.payoutAmount > 0 &&
    report.payoutExecuted &&
    !report.payoutClaimed
  );
}

/**
 * Calculate total claimable amount for a researcher
 */
export function getTotalClaimable(reports: BugReport[]): number {
  return reports.reduce((total, report) => {
    if (report.payoutExecuted && !report.payoutClaimed) {
      return total + report.payoutAmount;
    }
    return total;
  }, 0);
}

/**
 * Calculate total earned (including claimed) for a researcher
 */
export function getTotalEarned(reports: BugReport[]): number {
  return reports.reduce((total, report) => {
    if (report.payoutAmount > 0 && report.status === 2) {
      return total + report.payoutAmount;
    }
    return total;
  }, 0);
}
