'use client';

import { useEffect, useState } from 'react';
import { getTimeRemaining } from '@/lib/sui/triageQueries';
import { TriageVote } from '@/lib/sui/types';

interface VoteTimerProps {
  vote: TriageVote;
}

export function VoteTimer({ vote }: VoteTimerProps) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(vote));

  useEffect(() => {
    // Update timer every second
    const interval = setInterval(() => {
      setTimeLeft(getTimeRemaining(vote));
    }, 1000);

    return () => clearInterval(interval);
  }, [vote]);

  // If vote has ended
  if (timeLeft.total <= 0 || vote.resolved) {
    return (
      <div className="flex items-center gap-2 text-zinc-400">
        <span className="text-2xl">⏱️</span>
        <div>
          <p className="text-sm font-medium text-white">Voting Ended</p>
          <p className="text-xs text-zinc-500">Results finalized</p>
        </div>
      </div>
    );
  }

  // If less than 1 hour remaining, show as urgent
  const isUrgent = timeLeft.total < 60 * 60 * 1000; // 1 hour in milliseconds

  // If less than 24 hours, show in red
  const isCritical = timeLeft.total < 24 * 60 * 60 * 1000;

  return (
    <div className={`flex items-center gap-2 ${isCritical ? 'text-red-400' : isUrgent ? 'text-orange-400' : 'text-[#00ff88]'}`}>
      <span className="text-2xl">{isCritical ? '🚨' : '⏱️'}</span>
      <div>
        <p className="text-sm font-medium">
          {isCritical ? 'Voting ends soon!' : isUrgent ? 'Last hour!' : 'Voting ends in:'}
        </p>
        <p className="text-lg font-bold font-mono">
          {timeLeft.days > 0 && `${timeLeft.days}d `}
          {(timeLeft.days > 0 || timeLeft.hours > 0) && `${timeLeft.hours}h `}
          {(timeLeft.days > 0 || timeLeft.hours > 0 || timeLeft.minutes > 0) && `${timeLeft.minutes}m `}
          {timeLeft.seconds}s
        </p>
      </div>
    </div>
  );
}
