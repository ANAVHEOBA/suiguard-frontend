// Query functions for disclosure management

import { SuiClient } from '@mysten/sui/client';
import { DisclosureData, DisclosureTimeline } from './types';
import { BugReport } from './reportQueries';
import {
  DEFAULT_DISCLOSURE_DEADLINE_DAYS,
  MIN_DAYS_BEFORE_EARLY_DISCLOSURE,
  DISCLOSURE_WARNING_DAYS,
  NETWORK,
} from '../constants';

// Initialize Sui client using network from constants
const suiClient = new SuiClient({
  url: NETWORK === 'testnet'
    ? 'https://fullnode.testnet.sui.io:443'
    : 'https://fullnode.devnet.sui.io:443'
});

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Validate if a string is a valid Sui object ID (0x followed by hex)
 */
function isValidObjectId(id: string): boolean {
  return /^0x[a-fA-F0-9]{64}$/.test(id) || /^0x[a-fA-F0-9]+$/.test(id);
}

/**
 * Fetch disclosure data from report's dynamic fields
 */
export async function fetchDisclosureData(reportId: string): Promise<DisclosureData | null> {
  try {
    // Validate object ID format
    if (!isValidObjectId(reportId)) {
      console.warn('Invalid report ID format:', reportId);
      return null;
    }

    // Query dynamic fields for DisclosureData
    const dynamicFields = await suiClient.getDynamicFields({
      parentId: reportId,
    });

    for (const field of dynamicFields.data) {
      const fieldName = (field.name as any).value;
      if (fieldName === 'DisclosureData') {
        const disclosureField = await suiClient.getDynamicFieldObject({
          parentId: reportId,
          name: field.name,
        });

        if (disclosureField.data?.content && disclosureField.data.content.dataType === 'moveObject') {
          const fields = (disclosureField.data.content as any).fields.value;

          return {
            reportId,
            submittedAt: Number(fields.submitted_at),
            disclosureDeadline: Number(fields.disclosure_deadline),
            earlyDisclosureRequested: fields.early_disclosure_requested === true,
            earlyDisclosureApproved: fields.early_disclosure_approved === true,
            isPubliclyDisclosed: fields.is_publicly_disclosed === true,
            publicSealPolicy: fields.public_seal_policy ? new Uint8Array(fields.public_seal_policy) : null,
            disclosedAt: fields.disclosed_at ? Number(fields.disclosed_at) : null,
          };
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching disclosure data:', error);
    return null;
  }
}

/**
 * Calculate disclosure timeline from report
 */
export function getDisclosureTimeline(report: BugReport, disclosureData?: DisclosureData | null): DisclosureTimeline {
  const submittedDate = new Date(report.submittedAt);

  // Calculate default deadline (90 days from submission)
  const defaultDeadline = new Date(report.submittedAt + DEFAULT_DISCLOSURE_DEADLINE_DAYS * MILLISECONDS_PER_DAY);

  // Use disclosure data deadline if available
  const deadlineDate = disclosureData
    ? new Date(disclosureData.disclosureDeadline)
    : defaultDeadline;

  const disclosedDate = disclosureData?.disclosedAt ? new Date(disclosureData.disclosedAt) : null;

  const now = Date.now();
  const daysRemaining = Math.ceil((deadlineDate.getTime() - now) / MILLISECONDS_PER_DAY);
  const isOverdue = daysRemaining < 0;

  // Can request early if at least 14 days have passed since submission
  const daysSinceSubmission = Math.floor((now - report.submittedAt) / MILLISECONDS_PER_DAY);
  const canRequestEarly = daysSinceSubmission >= MIN_DAYS_BEFORE_EARLY_DISCLOSURE;

  return {
    submitted: submittedDate,
    deadline: deadlineDate,
    disclosed: disclosedDate,
    daysRemaining: Math.max(0, daysRemaining),
    isOverdue,
    canRequestEarly,
    earlyRequested: disclosureData?.earlyDisclosureRequested || false,
    earlyApproved: disclosureData?.earlyDisclosureApproved || false,
  };
}

/**
 * Check if researcher can request early disclosure
 */
export function canRequestEarlyDisclosure(report: BugReport, userAddress: string, disclosureData?: DisclosureData | null): boolean {
  const timeline = getDisclosureTimeline(report, disclosureData);

  return (
    report.researcher === userAddress &&
    report.status === 2 && // ACCEPTED
    timeline.canRequestEarly &&
    !timeline.earlyRequested &&
    !disclosureData?.isPubliclyDisclosed
  );
}

/**
 * Check if project owner can approve early disclosure
 */
export function canApproveEarlyDisclosure(report: BugReport, programOwner: string, userAddress: string, disclosureData?: DisclosureData | null): boolean {
  const timeline = getDisclosureTimeline(report, disclosureData);

  return (
    programOwner === userAddress &&
    timeline.earlyRequested &&
    !timeline.earlyApproved &&
    !disclosureData?.isPubliclyDisclosed
  );
}

/**
 * Check if anyone can publish disclosure (after deadline)
 */
export function canPublishDisclosure(report: BugReport, disclosureData?: DisclosureData | null): boolean {
  if (disclosureData?.isPubliclyDisclosed) {
    return false;
  }

  const timeline = getDisclosureTimeline(report, disclosureData);

  // Can publish if deadline passed OR early disclosure approved
  return timeline.isOverdue || timeline.earlyApproved;
}

/**
 * Get disclosure deadline as timestamp
 */
export function getDisclosureDeadline(report: BugReport): number {
  return report.submittedAt + DEFAULT_DISCLOSURE_DEADLINE_DAYS * MILLISECONDS_PER_DAY;
}

/**
 * Get days until disclosure
 */
export function getDaysUntilDisclosure(report: BugReport, disclosureData?: DisclosureData | null): number {
  const timeline = getDisclosureTimeline(report, disclosureData);
  return timeline.daysRemaining;
}

/**
 * Check if disclosure is public
 */
export function isDisclosurePublic(disclosureData?: DisclosureData | null): boolean {
  return disclosureData?.isPubliclyDisclosed || false;
}

/**
 * Check if disclosure deadline is approaching (< 7 days)
 */
export function isDisclosureApproaching(report: BugReport, disclosureData?: DisclosureData | null): boolean {
  const daysRemaining = getDaysUntilDisclosure(report, disclosureData);
  return daysRemaining > 0 && daysRemaining <= DISCLOSURE_WARNING_DAYS;
}

/**
 * Format disclosure status as human-readable string
 */
export function getDisclosureStatus(report: BugReport, disclosureData?: DisclosureData | null): string {
  if (disclosureData?.isPubliclyDisclosed) {
    return 'Publicly Disclosed';
  }

  const timeline = getDisclosureTimeline(report, disclosureData);

  if (timeline.earlyApproved) {
    return 'Early Disclosure Approved';
  }

  if (timeline.earlyRequested) {
    return 'Early Disclosure Requested';
  }

  if (timeline.isOverdue) {
    return 'Disclosure Overdue';
  }

  if (timeline.daysRemaining <= DISCLOSURE_WARNING_DAYS) {
    return `Disclosure in ${timeline.daysRemaining} days`;
  }

  return `Disclosure in ${timeline.daysRemaining} days`;
}

/**
 * Format deadline as human-readable string
 */
export function formatDisclosureDeadline(deadline: Date): string {
  return deadline.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Get time remaining in detailed format
 */
export function getTimeUntilDisclosure(report: BugReport, disclosureData?: DisclosureData | null): {
  days: number;
  hours: number;
  minutes: number;
  total: number;
} {
  const timeline = getDisclosureTimeline(report, disclosureData);
  const total = Math.max(0, timeline.deadline.getTime() - Date.now());

  const days = Math.floor(total / MILLISECONDS_PER_DAY);
  const hours = Math.floor((total % MILLISECONDS_PER_DAY) / (60 * 60 * 1000));
  const minutes = Math.floor((total % (60 * 60 * 1000)) / (60 * 1000));

  return { days, hours, minutes, total };
}

/**
 * Calculate percentage of disclosure timeline elapsed
 */
export function getDisclosureProgress(report: BugReport, disclosureData?: DisclosureData | null): number {
  const timeline = getDisclosureTimeline(report, disclosureData);
  const totalTime = timeline.deadline.getTime() - timeline.submitted.getTime();
  const elapsed = Date.now() - timeline.submitted.getTime();

  return Math.min(100, Math.max(0, (elapsed / totalTime) * 100));
}
