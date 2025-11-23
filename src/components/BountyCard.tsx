'use client';

interface BountyCardProps {
  title: string;
  company: string;
  logo?: string;
  maxBounty: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  submissions: number;
  timeLeft?: string;
  verified?: boolean;
}

const severityColors = {
  Critical: 'text-red-500 bg-red-500/10 border-red-500/20',
  High: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
  Medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
  Low: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
};

export default function BountyCard({
  title,
  company,
  logo,
  maxBounty,
  category,
  severity,
  submissions,
  timeLeft,
  verified = false,
}: BountyCardProps) {
  return (
    <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 sm:p-6 hover:border-[#00ff88]/50 transition-all hover:shadow-lg hover:shadow-[#00ff88]/10 cursor-pointer">
      {/* Header */}
      <div className="flex items-start justify-between mb-4 gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-zinc-800 rounded-lg flex items-center justify-center text-xl sm:text-2xl flex-shrink-0">
            {logo || '🔒'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h3 className="text-white font-semibold text-sm sm:text-base truncate">{company}</h3>
              {verified && (
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00ff88] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 truncate">{title}</p>
          </div>
        </div>
        <div className={`px-2 sm:px-3 py-1 rounded-full border text-[10px] sm:text-xs font-medium whitespace-nowrap flex-shrink-0 ${severityColors[severity]}`}>
          {severity}
        </div>
      </div>

      {/* Bounty Amount */}
      <div className="mb-4">
        <div className="text-xs sm:text-sm text-zinc-500 mb-1">Max Bounty</div>
        <div className="text-xl sm:text-2xl font-bold text-[#00ff88]">{maxBounty}</div>
      </div>

      {/* Details */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm">
        <div>
          <span className="text-zinc-500">Category: </span>
          <span className="text-zinc-300">{category}</span>
        </div>
        <div className="text-zinc-500">
          {submissions} submissions
        </div>
      </div>

      {timeLeft && (
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-zinc-800">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-500">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {timeLeft}
          </div>
        </div>
      )}

      {/* Hover Effect Arrow - Hidden on mobile */}
      <div className="hidden sm:block absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
        <svg className="w-5 h-5 text-[#00ff88]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>
    </div>
  );
}
