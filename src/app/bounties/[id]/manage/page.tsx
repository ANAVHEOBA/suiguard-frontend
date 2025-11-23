'use client';

import { use, useState } from 'react';
import { useBountyProgram, useBountyProgramDetails } from '@/hooks/useBountyPrograms';
import Link from 'next/link';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID, SHARED_OBJECTS, toMIST } from '@/lib/constants';
import { uploadToWalrus } from '@/lib/walrus/client';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ManageBountyPage({ params }: PageProps) {
  const { id: programId } = use(params);
  const account = useCurrentAccount();
  const { data: program, isLoading: programLoading, refetch } = useBountyProgram(programId);
  const { data: details } = useBountyProgramDetails(program?.walrusBlobId);
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [activeTab, setActiveTab] = useState<'funds' | 'tiers' | 'status' | 'details'>('funds');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Add Funds State
  const [fundAmount, setFundAmount] = useState('');

  // Update Tiers State
  const [criticalAmount, setCriticalAmount] = useState(program?.criticalAmount.toString() || '');
  const [highAmount, setHighAmount] = useState(program?.highAmount.toString() || '');
  const [mediumAmount, setMediumAmount] = useState(program?.mediumAmount.toString() || '');
  const [lowAmount, setLowAmount] = useState(program?.lowAmount.toString() || '');
  const [infoAmount, setInfoAmount] = useState(program?.informationalAmount.toString() || '');

  // Update Details State
  const [scope, setScope] = useState(details?.scope?.join('\n') || '');
  const [outOfScope, setOutOfScope] = useState(details?.outOfScope?.join('\n') || '');
  const [rules, setRules] = useState(details?.rules?.join('\n') || '');
  const [website, setWebsite] = useState(details?.website || '');
  const [documentation, setDocumentation] = useState(details?.documentation || '');
  const [contactEmail, setContactEmail] = useState(details?.contactEmail || '');

  const isOwner = account?.address === program?.owner;

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !program) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      const amount = parseFloat(fundAmount);
      if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
      }

      const tx = new Transaction();
      const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(toMIST(amount))]);

      tx.moveCall({
        target: `${PACKAGE_ID}::bounty_api::fund_bounty_program`,
        arguments: [
          tx.object(programId),
          coin,
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess(`Successfully added ${amount} SUI to the bounty pool!`);
            setFundAmount('');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to add funds');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Add funds error:', err);
      setError(err.message || 'Failed to add funds');
      setIsSubmitting(false);
    }
  };

  const handleUpdateTiers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !program) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::bounty_api::update_severity_tiers`,
        arguments: [
          tx.object(programId),
          tx.pure.u64(toMIST(parseFloat(criticalAmount))),
          tx.pure.u64(toMIST(parseFloat(highAmount))),
          tx.pure.u64(toMIST(parseFloat(mediumAmount))),
          tx.pure.u64(toMIST(parseFloat(lowAmount))),
          tx.pure.u64(toMIST(parseFloat(infoAmount))),
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess('Successfully updated reward tiers!');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to update tiers');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Update tiers error:', err);
      setError(err.message || 'Failed to update tiers');
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!account || !program) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      const tx = new Transaction();

      if (program.status) {
        // Pause program
        tx.moveCall({
          target: `${PACKAGE_ID}::bounty_api::pause_program`,
          arguments: [
            tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
            tx.object(programId),
          ],
        });
      } else {
        // Resume program
        tx.moveCall({
          target: `${PACKAGE_ID}::bounty_api::resume_program`,
          arguments: [
            tx.object(SHARED_OBJECTS.BOUNTY_REGISTRY),
            tx.object(programId),
          ],
        });
      }

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess(`Successfully ${program.status ? 'paused' : 'resumed'} the program!`);
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to change program status');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Toggle status error:', err);
      setError(err.message || 'Failed to change program status');
      setIsSubmitting(false);
    }
  };

  const handleUpdateDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !program) return;

    try {
      setError(null);
      setSuccess(null);
      setIsSubmitting(true);

      // Prepare updated details
      const updatedDetails = {
        scope: scope.split('\n').filter(s => s.trim()),
        outOfScope: outOfScope.split('\n').filter(s => s.trim()),
        rules: rules.split('\n').filter(s => s.trim()),
        website: website.trim(),
        documentation: documentation.trim(),
        contactEmail: contactEmail.trim(),
      };

      // Upload to Walrus
      const walrusBlobId = await uploadToWalrus(updatedDetails);

      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::bounty_api::update_program_details`,
        arguments: [
          tx.object(programId),
          tx.pure(new Uint8Array(walrusBlobId)),
        ],
      });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: () => {
            setSuccess('Successfully updated program details!');
            setIsSubmitting(false);
            refetch();
          },
          onError: (err) => {
            console.error('Transaction error:', err);
            setError(err.message || 'Failed to update details');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      console.error('Update details error:', err);
      setError(err.message || 'Failed to update details');
      setIsSubmitting(false);
    }
  };

  if (!account) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-yellow-900/20 border border-yellow-800 rounded-lg p-6 text-center">
            <p className="text-yellow-400 font-medium mb-2">Wallet Not Connected</p>
            <p className="text-zinc-400 text-sm">Please connect your wallet to manage your bounty program</p>
          </div>
        </div>
      </div>
    );
  }

  if (programLoading) {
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

  if (!program || !isOwner) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-400 font-medium mb-2">
              {!program ? 'Program Not Found' : 'Unauthorized'}
            </p>
            <p className="text-zinc-400 text-sm mb-4">
              {!program ? 'This bounty program does not exist' : 'Only the program owner can manage this bounty'}
            </p>
            <Link href="/bounties" className="text-[#00ff88] hover:text-[#00cc6a]">
              ← Back to Programs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <Link
          href={`/bounties/${programId}`}
          className="inline-flex items-center text-[#00ff88] hover:text-[#00cc6a] mb-6 transition-colors"
        >
          ← Back to Program
        </Link>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white mb-2">Manage Bounty Program</h1>
              <p className="text-sm sm:text-base text-zinc-400">{program.name}</p>
            </div>
            <Link
              href={`/bounties/${programId}/reports`}
              className="px-4 py-2 bg-[#00ff88]/10 border border-[#00ff88]/20 text-[#00ff88] rounded-lg font-medium hover:bg-[#00ff88]/20 transition-colors text-center text-sm sm:text-base whitespace-nowrap"
            >
              View Reports ({program.totalReports})
            </Link>
          </div>
        </div>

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

        {/* Tabs */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg mb-6">
          <div className="flex border-b border-zinc-800 overflow-x-auto">
            <button
              onClick={() => setActiveTab('funds')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'funds'
                  ? 'text-[#00ff88] border-b-2 border-[#00ff88]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Add Funds
            </button>
            <button
              onClick={() => setActiveTab('tiers')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'tiers'
                  ? 'text-[#00ff88] border-b-2 border-[#00ff88]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Reward Tiers
            </button>
            <button
              onClick={() => setActiveTab('status')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'status'
                  ? 'text-[#00ff88] border-b-2 border-[#00ff88]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Program Status
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'details'
                  ? 'text-[#00ff88] border-b-2 border-[#00ff88]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Program Details
            </button>
          </div>

          <div className="p-6">
            {/* Add Funds Tab */}
            {activeTab === 'funds' && (
              <form onSubmit={handleAddFunds} className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Add Funds to Escrow</h3>
                  <p className="text-sm text-zinc-400 mb-6">
                    Current pool: <span className="text-[#00ff88] font-semibold">{program.escrowBalance.toLocaleString()} SUI</span>
                  </p>

                  <label className="block text-sm font-medium text-white mb-2">
                    Amount to Add (SUI) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder="e.g., 100"
                    required
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#00ff88] text-black py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Adding Funds...' : 'Add Funds'}
                </button>
              </form>
            )}

            {/* Update Tiers Tab */}
            {activeTab === 'tiers' && (
              <form onSubmit={handleUpdateTiers} className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Update Reward Tiers</h3>
                  <p className="text-sm text-zinc-400 mb-6">
                    Set the payout amounts for each severity level
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-red-400 mb-2">
                        Critical Severity (SUI) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={criticalAmount}
                        onChange={(e) => setCriticalAmount(e.target.value)}
                        required
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-orange-400 mb-2">
                        High Severity (SUI) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={highAmount}
                        onChange={(e) => setHighAmount(e.target.value)}
                        required
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-yellow-400 mb-2">
                        Medium Severity (SUI) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={mediumAmount}
                        onChange={(e) => setMediumAmount(e.target.value)}
                        required
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-blue-400 mb-2">
                        Low Severity (SUI) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={lowAmount}
                        onChange={(e) => setLowAmount(e.target.value)}
                        required
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-2">
                        Informational (SUI) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={infoAmount}
                        onChange={(e) => setInfoAmount(e.target.value)}
                        required
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-zinc-400 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#00ff88] text-black py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Updating Tiers...' : 'Update Reward Tiers'}
                </button>
              </form>
            )}

            {/* Program Status Tab */}
            {activeTab === 'status' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Program Status</h3>
                  <p className="text-sm text-zinc-400 mb-6">
                    Pause your program to temporarily stop accepting new bug reports
                  </p>

                  <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-medium mb-1">Current Status</p>
                        <p className="text-sm text-zinc-400">
                          {program.status ? 'Active - Accepting Reports' : 'Paused - Not Accepting Reports'}
                        </p>
                      </div>
                      <div>
                        {program.status ? (
                          <span className="px-4 py-2 bg-[#00ff88]/20 text-[#00ff88] rounded-full text-sm font-medium">
                            Active
                          </span>
                        ) : (
                          <span className="px-4 py-2 bg-yellow-900/20 text-yellow-400 rounded-full text-sm font-medium">
                            Paused
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleToggleStatus}
                  disabled={isSubmitting}
                  className="w-full bg-[#00ff88] text-black py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting
                    ? (program.status ? 'Pausing Program...' : 'Resuming Program...')
                    : (program.status ? 'Pause Program' : 'Resume Program')
                  }
                </button>
              </div>
            )}

            {/* Update Details Tab */}
            {activeTab === 'details' && (
              <form onSubmit={handleUpdateDetails} className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Update Program Details</h3>
                  <p className="text-sm text-zinc-400 mb-6">
                    Update the detailed information stored on Walrus
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Scope (one per line)
                      </label>
                      <textarea
                        value={scope}
                        onChange={(e) => setScope(e.target.value)}
                        rows={4}
                        placeholder="Web application&#10;Smart contracts&#10;API endpoints"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Out of Scope (one per line)
                      </label>
                      <textarea
                        value={outOfScope}
                        onChange={(e) => setOutOfScope(e.target.value)}
                        rows={4}
                        placeholder="Social engineering&#10;Third-party services&#10;Physical attacks"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Rules (one per line)
                      </label>
                      <textarea
                        value={rules}
                        onChange={(e) => setRules(e.target.value)}
                        rows={4}
                        placeholder="Do not exploit vulnerabilities&#10;Submit reports privately&#10;No automated scanning without permission"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Website URL
                      </label>
                      <input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Documentation URL
                      </label>
                      <input
                        type="url"
                        value={documentation}
                        onChange={(e) => setDocumentation(e.target.value)}
                        placeholder="https://docs.example.com"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="security@example.com"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#00ff88] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#00ff88] text-black py-3 rounded-lg font-medium hover:bg-[#00cc6a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Updating Details...' : 'Update Program Details'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
