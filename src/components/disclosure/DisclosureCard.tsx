'use client';

import { useState } from 'react';
import { BugReport } from '@/lib/sui/reportQueries';
import { DisclosureData } from '@/lib/sui/types';
import { DisclosureTimeline } from './DisclosureTimeline';
import { DisclosureCountdown } from './DisclosureCountdown';
import {
  useRequestEarlyDisclosure,
  useApproveEarlyDisclosure,
  usePublishDisclosure,
} from '@/hooks/useDisclosure';
import {
  getDisclosureTimeline,
  canRequestEarlyDisclosure,
  canApproveEarlyDisclosure,
  canPublishDisclosure,
} from '@/lib/sui/disclosureQueries';
import { useCurrentAccount } from '@mysten/dapp-kit';

interface DisclosureCardProps {
  report: BugReport;
  programOwner: string;
  disclosureData?: DisclosureData | null;
  onRefresh?: () => void;
}

export function DisclosureCard({ report, programOwner, disclosureData, onRefresh }: DisclosureCardProps) {
  const account = useCurrentAccount();
  const timeline = getDisclosureTimeline(report, disclosureData);

  const { mutate: requestEarly, isPending: isRequesting } = useRequestEarlyDisclosure();
  const { mutate: approveEarly, isPending: isApproving } = useApproveEarlyDisclosure();
  const { mutate: publishDisclosure, isPending: isPublishing } = usePublishDisclosure();

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [sealPolicy, setSealPolicy] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const userCanRequestEarly = account
    ? canRequestEarlyDisclosure(report, account.address, disclosureData)
    : false;
  const userCanApprove = account
    ? canApproveEarlyDisclosure(report, programOwner, account.address, disclosureData)
    : false;
  const anyoneCanPublish = canPublishDisclosure(report, disclosureData);

  const handleRequestEarly = () => {
    setError(null);
    requestEarly(
      { programId: report.programId, reportId: report.id },
      {
        onSuccess: () => {
          setSuccess('Early disclosure request submitted!');
          setShowRequestModal(false);
          onRefresh?.();
        },
        onError: (err) => {
          setError(err.message || 'Failed to request early disclosure');
        },
      }
    );
  };

  const handleApprove = () => {
    if (!sealPolicy.trim()) {
      setError('Please provide a Seal policy ID');
      return;
    }

    setError(null);
    const policyBytes = new TextEncoder().encode(sealPolicy.trim());

    approveEarly(
      { programId: report.programId, reportId: report.id, publicSealPolicy: policyBytes },
      {
        onSuccess: () => {
          setSuccess('Early disclosure approved!');
          setShowApproveModal(false);
          setSealPolicy('');
          onRefresh?.();
        },
        onError: (err) => {
          setError(err.message || 'Failed to approve early disclosure');
        },
      }
    );
  };

  const handlePublish = () => {
    if (!sealPolicy.trim()) {
      setError('Please provide a Seal policy ID');
      return;
    }

    setError(null);
    const policyBytes = new TextEncoder().encode(sealPolicy.trim());

    publishDisclosure(
      { reportId: report.id, publicSealPolicy: policyBytes },
      {
        onSuccess: () => {
          setSuccess('Vulnerability publicly disclosed!');
          setShowPublishModal(false);
          setSealPolicy('');
          onRefresh?.();
        },
        onError: (err) => {
          setError(err.message || 'Failed to publish disclosure');
        },
      }
    );
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">📅 Disclosure Timeline</h3>
          <p className="text-sm text-zinc-400">Responsible disclosure management</p>
        </div>
        <DisclosureCountdown report={report} disclosureData={disclosureData} />
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-900/20 border border-red-800 rounded-lg p-3">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-3">
          <p className="text-[#00ff88] text-sm">{success}</p>
        </div>
      )}

      {/* Timeline Visualization */}
      <DisclosureTimeline timeline={timeline} />

      {/* Actions */}
      <div className="space-y-3">
        {/* Request Early Disclosure */}
        {userCanRequestEarly && (
          <button
            onClick={() => setShowRequestModal(true)}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            ⚡ Request Early Disclosure
          </button>
        )}

        {/* Approve Early Disclosure */}
        {userCanApprove && (
          <button
            onClick={() => setShowApproveModal(true)}
            className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            ✅ Approve Early Disclosure
          </button>
        )}

        {/* Publish Disclosure */}
        {anyoneCanPublish && !disclosureData?.isPubliclyDisclosed && (
          <button
            onClick={() => setShowPublishModal(true)}
            className="w-full px-4 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors"
          >
            🌍 Publish Public Disclosure
          </button>
        )}
      </div>

      {/* Request Early Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">Request Early Disclosure</h3>
            <p className="text-zinc-400 text-sm mb-6">
              Request permission from the project owner to disclose this vulnerability before the
              90-day deadline. This is appropriate when the fix has been deployed and verified.
            </p>

            <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4 mb-6 text-sm text-blue-400">
              <p className="font-medium mb-2">Early Disclosure Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Fix must be deployed and verified</li>
                <li>All users must be safe</li>
                <li>Minimum 14 days must have passed since submission</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleRequestEarly}
                disabled={isRequesting}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isRequesting ? 'Requesting...' : 'Submit Request'}
              </button>
              <button
                onClick={() => setShowRequestModal(false)}
                className="flex-1 px-4 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Early Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">Approve Early Disclosure</h3>
            <p className="text-zinc-400 text-sm mb-6">
              The researcher has requested permission to disclose this vulnerability early. Approve
              only if the fix is deployed and all users are safe.
            </p>

            <div className="mb-6">
              <label className="block text-sm font-medium text-white mb-2">
                Public Seal Policy ID *
              </label>
              <input
                type="text"
                value={sealPolicy}
                onChange={(e) => setSealPolicy(e.target.value)}
                placeholder="seal-policy-xyz..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-green-500 transition-colors font-mono text-sm"
              />
              <p className="text-xs text-zinc-500 mt-1">
                Seal protocol policy for transitioning encrypted report to public disclosure
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                disabled={isApproving}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isApproving ? 'Approving...' : 'Approve'}
              </button>
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setSealPolicy('');
                }}
                className="flex-1 px-4 py-3 bg-zinc-800 text-white rounded-lg font-medium hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">Publish Public Disclosure</h3>
            <p className="text-zinc-400 text-sm mb-6">
              Make this vulnerability publicly available. The full details will be visible to
              everyone to help educate the community and improve security practices.
            </p>

            <div className="mb-6">
              <label className="block text-sm font-medium text-white mb-2">
                Public Seal Policy ID *
              </label>
              <input
                type="text"
                value={sealPolicy}
                onChange={(e) => setSealPolicy(e.target.value)}
                placeholder="seal-policy-xyz..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors font-mono text-sm"
              />
              <p className="text-xs text-zinc-500 mt-1">
                Seal protocol policy for public disclosure
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className="flex-1 px-4 py-3 bg-[#00ff88] text-black rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50"
              >
                {isPublishing ? 'Publishing...' : 'Publish'}
              </button>
              <button
                onClick={() => {
                  setShowPublishModal(false);
                  setSealPolicy('');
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
  );
}
