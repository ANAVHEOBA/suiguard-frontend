'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { useCreateBounty } from '@/hooks/useCreateBounty';
import { MIN_ESCROW_SUI, MIN_PAYOUT_SUI, MIN_PROGRAM_DURATION_DAYS, MAX_PROGRAM_DURATION_DAYS } from '@/lib/constants';

export default function CreateBountyForm() {
  const router = useRouter();
  const { address, isAuthenticated } = useUnifiedAuth();
  const { mutateAsync: createBounty, isPending, uploadProgress } = useCreateBounty();

  // Form state
  const [formData, setFormData] = useState({
    // Basic Info
    name: '',
    description: '',

    // Extended Details
    website: '',
    documentation: '',
    contactEmail: '',
    githubRepo: '',
    scope: '',
    outOfScope: '',
    rules: '',
    rewardsInfo: '',
    kycRequired: false,

    // Funding & Payouts (TESTNET - reduced for easier testing)
    escrowAmount: 0.1, // 0.1 SUI for testnet
    criticalAmount: 0.08, // Must be <= escrowAmount
    highAmount: 0.05,
    mediumAmount: 0.03,
    lowAmount: 0.01,
    informationalAmount: 0,

    // Settings
    durationDays: 90,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Basic validations
    if (!formData.name.trim()) newErrors.name = 'Program name is required';
    if (formData.name.length > 100) newErrors.name = 'Name must be 100 characters or less';
    if (!formData.description.trim()) newErrors.description = 'Description is required';

    // Financial validations
    if (formData.escrowAmount < MIN_ESCROW_SUI) {
      newErrors.escrowAmount = `Minimum escrow is ${MIN_ESCROW_SUI} SUI`;
    }
    // Escrow must cover critical tier payout (contract requirement)
    if (formData.escrowAmount < formData.criticalAmount) {
      newErrors.escrowAmount = `Escrow must be >= critical tier payout (${formData.criticalAmount} SUI)`;
    }
    if (formData.criticalAmount < MIN_PAYOUT_SUI) {
      newErrors.criticalAmount = `Minimum ${MIN_PAYOUT_SUI} SUI`;
    }
    if (formData.highAmount < MIN_PAYOUT_SUI) {
      newErrors.highAmount = `Minimum ${MIN_PAYOUT_SUI} SUI`;
    }
    if (formData.mediumAmount < MIN_PAYOUT_SUI) {
      newErrors.mediumAmount = `Minimum ${MIN_PAYOUT_SUI} SUI`;
    }
    if (formData.lowAmount < MIN_PAYOUT_SUI) {
      newErrors.lowAmount = `Minimum ${MIN_PAYOUT_SUI} SUI`;
    }

    // Duration validation
    if (formData.durationDays < MIN_PROGRAM_DURATION_DAYS || formData.durationDays > MAX_PROGRAM_DURATION_DAYS) {
      newErrors.durationDays = `Duration must be between ${MIN_PROGRAM_DURATION_DAYS} and ${MAX_PROGRAM_DURATION_DAYS} days`;
    }

    // Tier ordering validation (optional but recommended)
    if (formData.criticalAmount < formData.highAmount) {
      newErrors.criticalAmount = 'Critical should be higher than High';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !address) {
      alert('Please connect your wallet or sign in with zkLogin first');
      return;
    }

    if (!validateForm()) return;

    try {
      console.log('User address:', address);
      console.log('Form data:', formData);

      await createBounty({
        name: formData.name,
        description: formData.description,
        details: {
          projectName: formData.name,
          website: formData.website || undefined,
          documentation: formData.documentation || undefined,
          contactEmail: formData.contactEmail || undefined,
          githubRepo: formData.githubRepo || undefined,
          scope: formData.scope.split('\n').filter(s => s.trim()),
          outOfScope: formData.outOfScope.split('\n').filter(s => s.trim()),
          rules: formData.rules.split('\n').filter(r => r.trim()),
          kycRequired: formData.kycRequired,
          rewardsInfo: formData.rewardsInfo,
        },
        escrowAmount: Number(formData.escrowAmount),
        criticalAmount: Number(formData.criticalAmount),
        highAmount: Number(formData.highAmount),
        mediumAmount: Number(formData.mediumAmount),
        lowAmount: Number(formData.lowAmount),
        informationalAmount: Number(formData.informationalAmount),
        durationDays: Number(formData.durationDays),
      });

      // Success! Redirect to bounties list
      alert('Bounty program created successfully! Redirecting...');
      router.push('/bounties');
    } catch (error: any) {
      console.error('Error creating bounty:', error);

      // Better error message
      let errorMsg = 'Failed to create bounty';
      if (error.message === 'Unexpected error') {
        errorMsg += ': Wallet signing failed. Please check:\n' +
                   '1. Your wallet is connected to Testnet\n' +
                   '2. You have enough SUI (need ' + formData.escrowAmount + ' + gas)\n' +
                   '3. Escrow amount must cover the critical tier payout\n' +
                   '4. Try refreshing the page\n' +
                   '5. Try a different wallet (Suiet)';
      } else {
        errorMsg += ': ' + error.message;
      }

      alert(errorMsg);
    }
  };

  if (!isAuthenticated || !address) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-zinc-900/50 border border-zinc-800 rounded-xl text-center">
        <p className="text-zinc-400">Please connect your wallet or sign in with zkLogin to create a bounty program</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      {/* Basic Information */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Basic Information</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Program Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
              placeholder="e.g., My DeFi Protocol Bug Bounty"
              maxLength={100}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Short Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
              placeholder="Brief description of your bounty program"
            />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
          </div>
        </div>
      </div>

      {/* Extended Details */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Program Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
              placeholder="https://yourproject.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Documentation</label>
            <input
              type="url"
              name="documentation"
              value={formData.documentation}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
              placeholder="https://docs.yourproject.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Contact Email</label>
            <input
              type="email"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
              placeholder="security@yourproject.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">GitHub Repository</label>
            <input
              type="url"
              name="githubRepo"
              value={formData.githubRepo}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
              placeholder="https://github.com/yourorg/repo"
            />
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Scope (one item per line)
            </label>
            <textarea
              name="scope"
              value={formData.scope}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50 font-mono text-sm"
              placeholder="Smart contracts&#10;Web application&#10;API endpoints"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Out of Scope (one item per line)
            </label>
            <textarea
              name="outOfScope"
              value={formData.outOfScope}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50 font-mono text-sm"
              placeholder="Third-party services&#10;Known issues&#10;Social engineering"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Program Rules (one rule per line)
            </label>
            <textarea
              name="rules"
              value={formData.rules}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50 font-mono text-sm"
              placeholder="No public disclosure before fix&#10;No automated scanning&#10;Submit original research only"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="kycRequired"
              checked={formData.kycRequired}
              onChange={handleChange}
              className="w-4 h-4 rounded border-zinc-700 bg-zinc-900"
            />
            <label className="text-sm text-zinc-300">KYC Required for Payouts</label>
          </div>
        </div>
      </div>

      {/* Funding & Payouts */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Funding & Severity Tiers</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Initial Escrow Amount (SUI) *
            </label>
            <input
              type="number"
              name="escrowAmount"
              value={formData.escrowAmount}
              onChange={handleChange}
              min={MIN_ESCROW_SUI}
              step="0.01"
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
            />
            <p className="text-xs text-zinc-500 mt-1">
              Minimum: {MIN_ESCROW_SUI} SUI (locked in escrow until bugs are paid out)
            </p>
            {errors.escrowAmount && <p className="text-red-500 text-sm mt-1">{errors.escrowAmount}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Critical Severity Payout (SUI) *
              </label>
              <input
                type="number"
                name="criticalAmount"
                value={formData.criticalAmount}
                onChange={handleChange}
                min={MIN_PAYOUT_SUI}
                step="0.01"
                className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
              />
              {errors.criticalAmount && <p className="text-red-500 text-sm mt-1">{errors.criticalAmount}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                High Severity Payout (SUI) *
              </label>
              <input
                type="number"
                name="highAmount"
                value={formData.highAmount}
                onChange={handleChange}
                min={MIN_PAYOUT_SUI}
                step="0.01"
                className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
              />
              {errors.highAmount && <p className="text-red-500 text-sm mt-1">{errors.highAmount}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Medium Severity Payout (SUI) *
              </label>
              <input
                type="number"
                name="mediumAmount"
                value={formData.mediumAmount}
                onChange={handleChange}
                min={MIN_PAYOUT_SUI}
                step="0.01"
                className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
              />
              {errors.mediumAmount && <p className="text-red-500 text-sm mt-1">{errors.mediumAmount}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Low Severity Payout (SUI) *
              </label>
              <input
                type="number"
                name="lowAmount"
                value={formData.lowAmount}
                onChange={handleChange}
                min={MIN_PAYOUT_SUI}
                step="0.01"
                className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
              />
              {errors.lowAmount && <p className="text-red-500 text-sm mt-1">{errors.lowAmount}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Informational Payout (SUI)
              </label>
              <input
                type="number"
                name="informationalAmount"
                value={formData.informationalAmount}
                onChange={handleChange}
                min="0"
                step="0.1"
                className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
              />
              <p className="text-xs text-zinc-500 mt-1">Can be 0 if not rewarding informational reports</p>
            </div>
          </div>
        </div>
      </div>

      {/* Program Settings */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Program Settings</h2>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Program Duration (days) *
          </label>
          <input
            type="number"
            name="durationDays"
            value={formData.durationDays}
            onChange={handleChange}
            min={MIN_PROGRAM_DURATION_DAYS}
            max={MAX_PROGRAM_DURATION_DAYS}
            className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white focus:outline-none focus:border-[#00ff88]/50"
          />
          <p className="text-xs text-zinc-500 mt-1">
            Between {MIN_PROGRAM_DURATION_DAYS} and {MAX_PROGRAM_DURATION_DAYS} days
          </p>
          {errors.durationDays && <p className="text-red-500 text-sm mt-1">{errors.durationDays}</p>}
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="px-8 py-4 bg-[#00ff88] hover:bg-[#00cc6a] rounded-lg text-black font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Creating...' : 'Create Bounty Program'}
        </button>
      </div>

      {/* Upload Progress */}
      {uploadProgress && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 text-center">
          <p className="text-blue-400 text-sm">{uploadProgress}</p>
        </div>
      )}
    </form>
  );
}
