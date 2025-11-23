'use client';

import { use, useState } from 'react';
import { useReport, useReportContent } from '@/hooks/useReports';
import { useBountyProgram } from '@/hooks/useBountyPrograms';
import { useClaimPayout } from '@/hooks/useClaimPayout';
import { useExecutePayout } from '@/hooks/useExecutePayout';
import { useReportTriageVotes } from '@/hooks/useTriage';
import { useDisclosureData } from '@/hooks/useDisclosure';
import { isPayoutClaimable } from '@/lib/sui/reportQueries';
import { DisclosureCard } from '@/components/disclosure/DisclosureCard';
import Link from 'next/link';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID, SHARED_OBJECTS, SUI_CLOCK, SEVERITY_LABELS, CATEGORY_LABELS, REPORT_STATUS_LABELS, toMIST } from '@/lib/constants';
import { uploadToWalrus } from '@/lib/walrus/client';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ReportDetailPage({ params }: PageProps) {
  const { id: reportId } = use(params);
  const account = useCurrentAccount();
  const { data: report, isLoading: reportLoading, refetch } = useReport(reportId);
  const { data: content, isLoading: contentLoading } = useReportContent(report?.walrusBlobId);
  const { data: program } = useBountyProgram(report?.programId);
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const { mutate: claimPayout, isPending: isClaimingPayout } = useClaimPayout();
  const { mutate: executePayout, isPending: isExecutingPayout } = useExecutePayout();
  const { data: triageVotes } = useReportTriageVotes(reportId);
  const { data: disclosureData } = useDisclosureData(reportId);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Action states
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showClarifyModal, setShowClarifyModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [clarificationMessage, setClarificationMessage] = useState('');

  const isOwner = account?.address === program?.owner;
  const isResearcher = account?.address === report?.researcher;

  const handleAcknowledge = async () => {
    if (!account || !report || !program) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::report_response::acknowledge_report`,
        arguments: [
          tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
          tx.object(report.programId),
          tx.object(reportId),
          tx.object(SUI_CLOCK),
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess('Report acknowledged successfully!');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to acknowledge report');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Acknowledge error:', err);
      setError(err.message || 'Failed to acknowledge report');
      setIsSubmitting(false);
    }
  };

  const handleRequestClarification = async () => {
    if (!account || !report || !clarificationMessage.trim()) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      // Upload clarification message to Walrus
      const messageContent = { message: clarificationMessage };
      const walrusBlobId = await uploadToWalrus(messageContent);

      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::report_response::request_clarification`,
        arguments: [
          tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
          tx.object(report.programId),
          tx.object(reportId),
          tx.pure(new Uint8Array(walrusBlobId)),
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess('Clarification requested successfully!');
            setShowClarifyModal(false);
            setClarificationMessage('');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to request clarification');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Request clarification error:', err);
      setError(err.message || 'Failed to request clarification');
      setIsSubmitting(false);
    }
  };

  const handleAcceptReport = async () => {
    if (!account || !report || !payoutAmount) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      const amount = parseFloat(payoutAmount);
      if (amount <= 0) {
        throw new Error('Payout amount must be greater than 0');
      }

      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::report_response::accept_report`,
        arguments: [
          tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
          tx.object(report.programId),
          tx.object(reportId),
          tx.pure.u64(toMIST(amount)),
          tx.object(SUI_CLOCK),
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess(`Report accepted with ${amount} SUI payout!`);
            setShowAcceptModal(false);
            setPayoutAmount('');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to accept report');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Accept report error:', err);
      setError(err.message || 'Failed to accept report');
      setIsSubmitting(false);
    }
  };

  const handleRejectReport = async () => {
    if (!account || !report) return;
    if (!confirm('Are you sure you want to reject this report? This action cannot be undone.')) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::report_response::reject_report`,
        arguments: [
          tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
          tx.object(report.programId),
          tx.object(reportId),
          tx.object(SUI_CLOCK),
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess('Report rejected');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to reject report');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Reject report error:', err);
      setError(err.message || 'Failed to reject report');
      setIsSubmitting(false);
    }
  };

  const handleClaimPayout = () => {
    if (!report) return;

    claimPayout(
      { reportId: report.id },
      {
        onSuccess: () => {
          setSuccess(`Successfully claimed ${report.payoutAmount} SUI!`);
          refetch();
        },
        onError: (err) => {
          console.error('Claim payout error:', err);
          setError(err.message || 'Failed to claim payout');
        },
      }
    );
  };

  const handleExecutePayout = () => {
    if (!report || !program) return;

    executePayout(
      { programId: program.id, reportId: report.id },
      {
        onSuccess: () => {
          setSuccess(`Payout of ${report.payoutAmount} SUI executed successfully! Researcher can now claim.`);
          refetch();
        },
        onError: (err) => {
          console.error('Execute payout error:', err);
          setError(err.message || 'Failed to execute payout');
        },
      }
    );
  };

  const canClaimPayout = report && account ? isPayoutClaimable(report, account.address) : false;
  const canExecutePayout = report && account && isOwner && report.status === 2 && report.payoutAmount > 0 && !report.payoutExecuted;

  if (!account) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-6 text-center">
            <p className="text-yellow-400 font-medium mb-2">Wallet Not Connected</p>
            <p className="text-zinc-400 text-sm">Please connect your wallet to view this report</p>
          </div>
        </div>
      </div>
    );
  }

  if (reportLoading) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-zinc-800 rounded w-1/3"></div>
            <div className="h-64 bg-zinc-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Report Not Found</p>
            <Link href="/bounties" className="text-[#00ff88] hover:text-[#00cc6a]">
              ← Back to Programs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Get severity color
  const getSeverityColor = (severity: number) => {
    switch (severity) {
      case 0: return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 1: return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 2: return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 3: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 4: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  // Get status color
  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'text-blue-400 bg-blue-500/10';
      case 1: return 'text-yellow-400 bg-yellow-500/10';
      case 2: return 'text-green-400 bg-green-500/10';
      case 3: return 'text-red-400 bg-red-500/10';
      case 4: return 'text-zinc-400 bg-zinc-500/10';
      case 5: return 'text-zinc-400 bg-zinc-500/10';
      case 6: return 'text-[#00ff88] bg-[#00ff88]/10';
      default: return 'text-zinc-400 bg-zinc-500/10';
    }
  };

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <Link
          href={program ? `/bounties/${program.id}/reports` : '/bounties'}
          className="inline-flex items-center text-[#00ff88] hover:text-[#00cc6a] mb-6 transition-colors"
        >
          ← Back to Reports
        </Link>

        {/* Status/Error Messages */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-4 mb-6">
            <p className="text-[#00ff88] text-sm">{success}</p>
          </div>
        )}

        {/* Report Header */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-white mb-3">Bug Report</h1>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getSeverityColor(report.severity)}`}>
                  {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} Severity
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(report.status)}`}>
                  {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-zinc-500 mb-1">Category</p>
              <p className="text-white">{CATEGORY_LABELS[report.category as keyof typeof CATEGORY_LABELS]}</p>
            </div>
            <div>
              <p className="text-zinc-500 mb-1">Submitted</p>
              <p className="text-white">{new Date(report.submittedAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-zinc-500 mb-1">Researcher</p>
              <p className="text-white font-mono text-xs">
                {report.researcher.slice(0, 12)}...{report.researcher.slice(-8)}
              </p>
            </div>
            {report.payoutAmount > 0 && (
              <div>
                <p className="text-zinc-500 mb-1">Payout Amount</p>
                <p className="text-[#00ff88] font-semibold">{report.payoutAmount.toLocaleString()} SUI</p>
              </div>
            )}
          </div>
        </div>

        {/* Report Content */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Report Details</h2>

          {contentLoading && (
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-zinc-800 rounded w-full"></div>
              <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
              <div className="h-4 bg-zinc-800 rounded w-5/6"></div>
            </div>
          )}

          {content && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-white mb-2">Title</h3>
                <p className="text-zinc-300">{content.title}</p>
              </div>

              <div>
                <h3 className="font-semibold text-white mb-2">Description</h3>
                <p className="text-zinc-300 whitespace-pre-wrap">{content.description}</p>
              </div>

              <div>
                <h3 className="font-semibold text-white mb-2">Proof of Concept</h3>
                <pre className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 text-zinc-300 text-sm overflow-x-auto">
                  {content.proof_of_concept}
                </pre>
              </div>

              <div>
                <h3 className="font-semibold text-white mb-2">Impact</h3>
                <p className="text-zinc-300 whitespace-pre-wrap">{content.impact}</p>
              </div>

              <div>
                <h3 className="font-semibold text-white mb-2">Remediation</h3>
                <p className="text-zinc-300 whitespace-pre-wrap">{content.remediation}</p>
              </div>

              <div>
                <h3 className="font-semibold text-white mb-2">Affected Targets</h3>
                <ul className="list-disc list-inside space-y-1 text-zinc-300">
                  {report.affectedTargets.map((target, i) => (
                    <li key={i} className="font-mono text-sm">{target}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Disclosure Management Section */}
        {report && report.status === 2 && program && (
          <DisclosureCard
            report={report}
            programOwner={program.owner}
            disclosureData={disclosureData}
            onRefresh={refetch}
          />
        )}

        {/* Triage Voting Section */}
        {triageVotes && triageVotes.length > 0 && (
          <div className="bg-purple-900/20 border border-purple-800 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-purple-400 mb-1">🗳️ Community Triage Vote Active</h3>
                <p className="text-sm text-zinc-400">
                  {triageVotes.length} active {triageVotes.length === 1 ? 'vote' : 'votes'} on this report
                </p>
              </div>
              <Link
                href={`/reports/${reportId}/triage`}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
              >
                View & Vote
              </Link>
            </div>
            <p className="text-sm text-zinc-500">
              The security community is voting to validate the severity of this report. Participate to help ensure accurate assessment.
            </p>
          </div>
        )}

        {/* Request Triage Button */}
        {!isOwner && report.status === 0 && (!triageVotes || triageVotes.length === 0) && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Request Community Triage</h3>
                <p className="text-sm text-zinc-400">
                  Think the severity should be different? Request a community vote to validate.
                </p>
              </div>
              <Link
                href={`/reports/${reportId}/triage`}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors whitespace-nowrap"
              >
                Start Vote
              </Link>
            </div>
          </div>
        )}

        {/* Owner Actions - Review Report */}
        {isOwner && report.status === 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleAcknowledge}
                disabled={isSubmitting}
                className="px-4 py-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg font-medium hover:bg-blue-500/20 transition-colors disabled:opacity-50"
              >
                Acknowledge Report
              </button>
              <button
                onClick={() => setShowClarifyModal(true)}
                disabled={isSubmitting}
                className="px-4 py-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-lg font-medium hover:bg-yellow-500/20 transition-colors disabled:opacity-50"
              >
                Request Clarification
              </button>
              <button
                onClick={() => setShowAcceptModal(true)}
                disabled={isSubmitting}
                className="px-4 py-3 bg-[#00ff88]/10 border border-[#00ff88]/20 text-[#00ff88] rounded-lg font-medium hover:bg-[#00ff88]/20 transition-colors disabled:opacity-50"
              >
                Accept Report
              </button>
              <button
                onClick={handleRejectReport}
                disabled={isSubmitting}
                className="px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
              >
                Reject Report
              </button>
            </div>
          </div>
        )}

        {/* Owner Actions - Execute Payout */}
        {canExecutePayout && (
          <div className="bg-orange-900/20 border border-orange-800 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-orange-400 mb-1">Execute Payout Required</h3>
                <p className="text-sm text-zinc-400 mb-2">
                  This report has been accepted. You must execute the payout to transfer funds from your program's escrow.
                </p>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="px-2 py-1 bg-zinc-800 rounded">Step 1: Accept Report ✓</span>
                  <span className="text-zinc-600">→</span>
                  <span className="px-2 py-1 bg-orange-900/30 border border-orange-800 text-orange-400 rounded font-semibold">Step 2: Execute Payout</span>
                  <span className="text-zinc-600">→</span>
                  <span className="px-2 py-1 bg-zinc-800 rounded">Step 3: Researcher Claims</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <p className="text-2xl font-bold text-orange-400">
                  {report.payoutAmount.toLocaleString()} SUI
                </p>
                <button
                  onClick={handleExecutePayout}
                  disabled={isExecutingPayout}
                  className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isExecutingPayout ? 'Executing...' : 'Execute Payout'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Researcher Actions - Claim Payout */}
        {isResearcher && canClaimPayout && (
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#00ff88] mb-1">Payout Ready!</h3>
                <p className="text-sm text-zinc-400">
                  Your bug report has been accepted and the payout is ready to claim
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <p className="text-3xl font-bold text-[#00ff88]">
                  {report.payoutAmount.toLocaleString()} SUI
                </p>
                <button
                  onClick={handleClaimPayout}
                  disabled={isClaimingPayout}
                  className="px-6 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isClaimingPayout ? 'Claiming...' : 'Claim Payout'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Owner Info - Payout Executed, Waiting for Claim */}
        {isOwner && report.status === 2 && report.payoutExecuted && !report.payoutClaimed && (
          <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-4xl">⏳</div>
                <div>
                  <h3 className="text-lg font-bold text-blue-400 mb-1">Payout Executed</h3>
                  <p className="text-sm text-zinc-400">
                    {report.payoutAmount.toLocaleString()} SUI has been transferred to the report. Waiting for researcher to claim.
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="px-3 py-1 bg-blue-900/30 border border-blue-800 text-blue-400 rounded text-xs font-semibold">
                  Step 2/3 Complete
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Owner Info - Payout Claimed (Complete) */}
        {isOwner && report.status === 2 && report.payoutClaimed && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="text-4xl">✅</div>
              <div>
                <h3 className="text-lg font-bold text-[#00ff88] mb-1">Payment Complete</h3>
                <p className="text-sm text-zinc-400">
                  Researcher has claimed {report.payoutAmount.toLocaleString()} SUI for this report
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Researcher Info - Payout Already Claimed */}
        {isResearcher && report.status === 2 && report.payoutClaimed && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="text-4xl">✅</div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Payout Claimed</h3>
                <p className="text-sm text-zinc-400">
                  You've successfully claimed {report.payoutAmount.toLocaleString()} SUI for this report
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Accept Modal */}
        {showAcceptModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-white mb-4">Accept Report</h3>
              <p className="text-zinc-400 text-sm mb-4">
                Set the payout amount for this vulnerability report
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-white mb-2">
                  Payout Amount (SUI) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  placeholder="e.g., 1000"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors"
                />
                <p className="text-xs text-zinc-500 mt-2">
                  Suggested: {program && SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} = ~{
                    report.severity === 0 ? program?.criticalAmount :
                    report.severity === 1 ? program?.highAmount :
                    report.severity === 2 ? program?.mediumAmount :
                    report.severity === 3 ? program?.lowAmount :
                    program?.informationalAmount
                  } SUI
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleAcceptReport}
                  disabled={isSubmitting || !payoutAmount}
                  className="flex-1 px-4 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Processing...' : 'Confirm Accept'}
                </button>
                <button
                  onClick={() => {
                    setShowAcceptModal(false);
                    setPayoutAmount('');
                  }}
                  className="flex-1 px-4 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Clarify Modal */}
        {showClarifyModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-white mb-4">Request Clarification</h3>
              <p className="text-zinc-400 text-sm mb-4">
                Ask the researcher for more information about this report
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-white mb-2">
                  Message *
                </label>
                <textarea
                  value={clarificationMessage}
                  onChange={(e) => setClarificationMessage(e.target.value)}
                  placeholder="Please provide more details about..."
                  rows={4}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleRequestClarification}
                  disabled={isSubmitting || !clarificationMessage.trim()}
                  className="flex-1 px-4 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Sending...' : 'Send Request'}
                </button>
                <button
                  onClick={() => {
                    setShowClarifyModal(false);
                    setClarificationMessage('');
                  }}
                  className="flex-1 px-4 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
