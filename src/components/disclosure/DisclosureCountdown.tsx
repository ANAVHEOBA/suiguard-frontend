'use client';

import { useEffect, useState } from 'react';
import { BugReport } from '@/lib/sui/reportQueries';
import { DisclosureData } from '@/lib/sui/types';
import { getTimeUntilDisclosure, getDaysUntilDisclosure } from '@/lib/sui/disclosureQueries';

interface DisclosureCountdownProps {
  report: BugReport;
  disclosureData?: DisclosureData | null;
}

export function DisclosureCountdown({ report, disclosureData }: DisclosureCountdownProps) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeUntilDisclosure(report, disclosureData));

  useEffect(() => {
    // Update countdown every minute
    const interval = setInterval(() => {
      setTimeLeft(getTimeUntilDisclosure(report, disclosureData));
    }, 60000);

    return () => clearInterval(interval);
  }, [report, disclosureData]);

  // If already disclosed
  if (disclosureData?.isPubliclyDisclosed) {
    return (
      <div className="flex items-center gap-2 text-[#00ff88]">
        <span className="text-2xl">🌍</span>
        <div>
          <p className="text-sm font-medium">Publicly Disclosed</p>
          <p className="text-xs text-zinc-400">Vulnerability details are public</p>
        </div>
      </div>
    );
  }

  const daysRemaining = getDaysUntilDisclosure(report, disclosureData);

  // If deadline passed
  if (timeLeft.total <= 0) {
    return (
      <div className="flex items-center gap-2 text-red-400">
        <span className="text-2xl">⏰</span>
        <div>
          <p className="text-sm font-medium">Disclosure Overdue</p>
          <p className="text-xs text-zinc-400">Can be published anytime</p>
        </div>
      </div>
    );
  }

  // Color coding based on time remaining
  const isUrgent = daysRemaining <= 7;
  const isCritical = daysRemaining <= 3;

  return (
    <div
      className={`flex items-center gap-2 ${
        isCritical ? 'text-red-400' : isUrgent ? 'text-orange-400' : 'text-blue-400'
      }`}
    >
      <span className="text-2xl">{isCritical ? '🚨' : isUrgent ? '⏰' : '📅'}</span>
      <div>
        <p className="text-sm font-medium">
          {isCritical ? 'Disclosure imminent!' : isUrgent ? 'Disclosure soon' : 'Disclosure in:'}
        </p>
        <p className="text-lg font-bold font-mono">
          {timeLeft.days > 0 && `${timeLeft.days}d `}
          {timeLeft.hours > 0 && `${timeLeft.hours}h`}
        </p>
        <p className="text-xs text-zinc-500">
          {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} until public
        </p>
      </div>
    </div>
  );
}
