'use client';

import { use, useState } from 'react';
import { useBountyProgram } from '@/hooks/useBountyPrograms';
import Link from 'next/link';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { Transaction } from '@mysten/sui/transactions';
import { bcs } from '@mysten/sui/bcs';
import { PACKAGE_ID, SHARED_OBJECTS, SUI_CLOCK, SEVERITY, CATEGORY, toMIST } from '@/lib/constants';
import { uploadToWalrus } from '@/lib/walrus/client';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function SubmitReportPage({ params }: PageProps) {
  const { id: programId } = use(params);
  const { address, isAuthenticated, signAndExecuteTransaction } = useUnifiedAuth();
  const { data: program, isLoading: programLoading } = useBountyProgram(programId);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [proofOfConcept, setProofOfConcept] = useState('');
  const [impact, setImpact] = useState('');
  const [remediation, setRemediation] = useState('');
  const [severity, setSeverity] = useState<number>(SEVERITY.MEDIUM);
  const [category, setCategory] = useState<number>(CATEGORY.OTHER);
  const [affectedTargets, setAffectedTargets] = useState<string>('');
  const [sealPolicyId, setSealPolicyId] = useState('');

  // Submission state
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !address) {
      setError('Please connect your wallet or sign in with zkLogin first');
      return;
    }

    try {
      setError(null);
      setIsUploading(true);

      // Prepare report content for Walrus
      const reportContent = {
        title,
        description,
        proof_of_concept: proofOfConcept,
        impact,
        remediation,
      };

      // Upload to Walrus
      const walrusBlobId = await uploadToWalrus(reportContent);

      setIsUploading(false);
      setIsSubmitting(true);

      // Prepare affected targets
      const targets = affectedTargets
        .split('\n')
        .filter(t => t.trim())
        .map(t => new Uint8Array(new TextEncoder().encode(t.trim())));

      if (targets.length === 0) {
        throw new Error('At least one affected target is required');
      }

      // Build transaction
      const tx = new Transaction();

      // Create submission fee coin (0.1 SUI)
      const [feeCoin] = tx.splitCoins(tx.gas, [tx.pure.u64(toMIST(0.1))]);

      // Prepare Seal policy ID if provided
      const sealPolicyIdBytes = sealPolicyId.trim()
        ? new Uint8Array(new TextEncoder().encode(sealPolicyId.trim()))
        : null;

      // Serialize targets using BCS
      const targetsData = bcs.vector(bcs.vector(bcs.u8())).serialize(targets.map(t => Array.from(t))).toBytes();

      tx.moveCall({
        target: `${PACKAGE_ID}::report_api::submit_bug_report`,
        arguments: [
          tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
          tx.pure.id(programId),
          tx.pure.u8(severity),
          tx.pure.u8(category),
          tx.pure(new Uint8Array(walrusBlobId)),
          sealPolicyIdBytes ? tx.pure(sealPolicyIdBytes) : tx.pure.option('vector<u8>', null),
          tx.pure(targetsData),
          feeCoin,
          tx.object(SUI_CLOCK),
        ],
      });

      // Execute transaction
      await signAndExecuteTransaction(tx);

      setSuccess(true);
      setIsSubmitting(false);
    } catch (err: any) {
      console.error('Submission error:', err);
      setError(err.message || 'Failed to submit report');
      setIsUploading(false);
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated || !address) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-6 text-center">
            <p className="text-yellow-400 font-medium mb-2">Not Authenticated</p>
            <p className="text-zinc-400 text-sm">
              Please connect your wallet or sign in with zkLogin to submit a bug report
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (programLoading) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-zinc-800 rounded w-1/3"></div>
            <div className="h-64 bg-zinc-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">Program Not Found</p>
            <Link href="/bounties" className="text-[#00ff88] hover:text-[#00cc6a]">
              ← Back to Programs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/20 rounded-lg p-8 text-center">
            <div className="text-6xl mb-4">✓</div>
            <h2 className="text-2xl font-bold text-[#00ff88] mb-2">Report Submitted!</h2>
            <p className="text-zinc-400 mb-6">
              Your bug report has been successfully submitted to {program.name}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href={`/bounties/${programId}`}
                className="px-6 py-3 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
              >
                Back to Program
              </Link>
              <Link
                href="/bounties"
                className="px-6 py-3 bg-[#00ff88] text-black rounded-lg hover:bg-[#00cc6a] transition-colors"
              >
                Browse Programs
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <Link
          href={`/bounties/${programId}`}
          className="inline-flex items-center text-[#00ff88] hover:text-[#00cc6a] mb-6 transition-colors"
        >
          ← Back to Program
        </Link>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">Submit Bug Report</h1>
          <p className="text-zinc-400">
            Submit a vulnerability report for <span className="text-[#00ff88]">{program.name}</span>
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Report Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Critical Access Control Vulnerability in Admin Functions"
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors"
            />
          </div>

          {/* Severity and Category */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
              <label className="block text-sm font-medium text-white mb-2">
                Severity *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00ff88] transition-colors"
              >
                <option value={SEVERITY.CRITICAL}>Critical</option>
                <option value={SEVERITY.HIGH}>High</option>
                <option value={SEVERITY.MEDIUM}>Medium</option>
                <option value={SEVERITY.LOW}>Low</option>
                <option value={SEVERITY.INFORMATIONAL}>Informational</option>
              </select>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
              <label className="block text-sm font-medium text-white mb-2">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(Number(e.target.value))}
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00ff88] transition-colors"
              >
                <option value={CATEGORY.REENTRANCY}>Reentrancy</option>
                <option value={CATEGORY.OVERFLOW}>Overflow/Underflow</option>
                <option value={CATEGORY.LOGIC_ERROR}>Logic Error</option>
                <option value={CATEGORY.ACCESS_CONTROL}>Access Control</option>
                <option value={CATEGORY.PRICE_MANIPULATION}>Price Manipulation</option>
                <option value={CATEGORY.DENIAL_OF_SERVICE}>Denial of Service</option>
                <option value={CATEGORY.FRONT_RUNNING}>Front Running</option>
                <option value={CATEGORY.OTHER}>Other</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Vulnerability Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the vulnerability in detail..."
              rows={6}
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
            />
          </div>

          {/* Proof of Concept */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Proof of Concept *
            </label>
            <textarea
              value={proofOfConcept}
              onChange={(e) => setProofOfConcept(e.target.value)}
              placeholder="Provide code, steps, or other evidence demonstrating the vulnerability..."
              rows={8}
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none font-mono text-sm"
            />
          </div>

          {/* Impact */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Impact Assessment *
            </label>
            <textarea
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              placeholder="Explain the potential impact of this vulnerability..."
              rows={4}
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
            />
          </div>

          {/* Remediation */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Remediation Suggestions *
            </label>
            <textarea
              value={remediation}
              onChange={(e) => setRemediation(e.target.value)}
              placeholder="Suggest how to fix this vulnerability..."
              rows={4}
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
            />
          </div>

          {/* Affected Targets */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Affected Targets *
            </label>
            <p className="text-sm text-zinc-500 mb-2">
              Enter contract addresses, function names, or module paths (one per line)
            </p>
            <textarea
              value={affectedTargets}
              onChange={(e) => setAffectedTargets(e.target.value)}
              placeholder="0x123::module::function&#10;0x456::another::target"
              rows={4}
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none font-mono text-sm"
            />
          </div>

          {/* Optional Seal Policy ID */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <label className="block text-sm font-medium text-white mb-2">
              Seal Policy ID (Optional)
            </label>
            <p className="text-sm text-zinc-500 mb-2">
              Provide a Seal protocol policy ID for encrypted disclosure
            </p>
            <input
              type="text"
              value={sealPolicyId}
              onChange={(e) => setSealPolicyId(e.target.value)}
              placeholder="be-IZbSmV5H..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors font-mono text-sm"
            />
          </div>

          {/* Fee Notice */}
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-4">
            <p className="text-sm text-yellow-400">
              <strong>Submission Fee:</strong> 0.1 SUI (refunded if report is accepted)
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isUploading || isSubmitting}
            className="w-full bg-[#00ff88] text-black py-4 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading
              ? 'Uploading to Walrus...'
              : isSubmitting
              ? 'Submitting Report...'
              : 'Submit Bug Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
