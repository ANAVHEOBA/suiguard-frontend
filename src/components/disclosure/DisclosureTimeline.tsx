'use client';

import { DisclosureTimeline as TimelineData } from '@/lib/sui/types';
import { formatDisclosureDeadline } from '@/lib/sui/disclosureQueries';

interface DisclosureTimelineProps {
  timeline: TimelineData;
}

export function DisclosureTimeline({ timeline }: DisclosureTimelineProps) {
  const progress = timeline.disclosed
    ? 100
    : Math.min(
        100,
        ((Date.now() - timeline.submitted.getTime()) /
          (timeline.deadline.getTime() - timeline.submitted.getTime())) *
          100
      );

  return (
    <div className="space-y-4">
      {/* Timeline Visualization */}
      <div className="relative">
        {/* Progress Bar */}
        <div className="absolute top-4 left-0 right-0 h-1 bg-zinc-800">
          <div
            className={`h-full transition-all duration-500 ${
              timeline.disclosed
                ? 'bg-[#00ff88]'
                : timeline.isOverdue
                ? 'bg-red-500'
                : timeline.daysRemaining <= 7
                ? 'bg-orange-500'
                : 'bg-blue-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Timeline Points */}
        <div className="relative flex justify-between items-start pt-8">
          {/* Submitted */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-[#00ff88] border-4 border-black flex items-center justify-center mb-2 relative -top-8">
              <span className="text-xs">✓</span>
            </div>
            <div className="text-center">
              <p className="text-xs text-white font-medium">Submitted</p>
              <p className="text-xs text-zinc-500">
                {formatDisclosureDeadline(timeline.submitted)}
              </p>
            </div>
          </div>

          {/* Fixed (if early disclosure) */}
          {timeline.earlyApproved && (
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-[#00ff88] border-4 border-black flex items-center justify-center mb-2 relative -top-8">
                <span className="text-xs">✓</span>
              </div>
              <div className="text-center">
                <p className="text-xs text-white font-medium">Fix Approved</p>
                <p className="text-xs text-zinc-500">Early disclosure</p>
              </div>
            </div>
          )}

          {/* Deadline */}
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full border-4 border-black flex items-center justify-center mb-2 relative -top-8 ${
                timeline.disclosed
                  ? 'bg-[#00ff88]'
                  : timeline.isOverdue
                  ? 'bg-red-500'
                  : timeline.daysRemaining <= 7
                  ? 'bg-orange-500'
                  : 'bg-zinc-700'
              }`}
            >
              {timeline.disclosed ? (
                <span className="text-xs">✓</span>
              ) : timeline.isOverdue ? (
                <span className="text-xs">!</span>
              ) : (
                <span className="text-xs text-zinc-400">{timeline.daysRemaining}</span>
              )}
            </div>
            <div className="text-center">
              <p
                className={`text-xs font-medium ${
                  timeline.isOverdue ? 'text-red-400' : 'text-white'
                }`}
              >
                {timeline.earlyApproved ? 'Can Disclose' : 'Deadline'}
              </p>
              <p className="text-xs text-zinc-500">
                {formatDisclosureDeadline(timeline.deadline)}
              </p>
            </div>
          </div>

          {/* Public Disclosure */}
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full border-4 border-black flex items-center justify-center mb-2 relative -top-8 ${
                timeline.disclosed
                  ? 'bg-[#00ff88]'
                  : 'bg-zinc-700'
              }`}
            >
              {timeline.disclosed && <span className="text-xs">✓</span>}
            </div>
            <div className="text-center">
              <p className="text-xs text-white font-medium">Public</p>
              <p className="text-xs text-zinc-500">
                {timeline.disclosed && timeline.disclosed
                  ? formatDisclosureDeadline(timeline.disclosed)
                  : 'Pending'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Message */}
      <div
        className={`rounded-lg p-4 text-sm ${
          timeline.disclosed
            ? 'bg-[#00ff88]/10 border border-[#00ff88]/20 text-[#00ff88]'
            : timeline.isOverdue
            ? 'bg-red-900/20 border border-red-800 text-red-400'
            : timeline.daysRemaining <= 7
            ? 'bg-orange-900/20 border border-orange-800 text-orange-400'
            : 'bg-blue-900/20 border border-blue-800 text-blue-400'
        }`}
      >
        {timeline.disclosed
          ? '✅ This vulnerability has been publicly disclosed'
          : timeline.isOverdue
          ? '⚠️ Disclosure deadline has passed - can be published anytime'
          : timeline.earlyApproved
          ? '⚡ Early disclosure approved - can be published now'
          : timeline.earlyRequested
          ? '🕐 Early disclosure requested - waiting for approval'
          : timeline.daysRemaining <= 7
          ? `⏰ Disclosure approaching - ${timeline.daysRemaining} days remaining`
          : `📅 Standard 90-day disclosure timeline - ${timeline.daysRemaining} days remaining`}
      </div>
    </div>
  );
}
