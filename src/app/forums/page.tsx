'use client';

import { useForums } from '@/hooks/useForums';
import { FORUM_CATEGORY_LABELS } from '@/lib/constants';
import Link from 'next/link';

export default function ForumsPage() {
  const { data: forums, isLoading, error } = useForums();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00ff88]"></div>
            <p className="mt-4 text-zinc-400">Loading forums...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6">
            <p className="text-red-400">Error loading forums: {error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  // Group forums by category
  const forumsByCategory = forums?.reduce((acc, forum) => {
    const category = forum.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(forum);
    return acc;
  }, {} as Record<number, typeof forums>);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">Community Forums</h1>
          <p className="text-zinc-400 text-lg">
            Discuss security research, share knowledge, and connect with the SuiGuard community
          </p>
        </div>

        {/* Forums by Category */}
        <div className="space-y-8">
          {forumsByCategory && Object.entries(forumsByCategory).map(([categoryNum, categoryForums]) => {
            const category = Number(categoryNum);
            const categoryLabel = FORUM_CATEGORY_LABELS[category as keyof typeof FORUM_CATEGORY_LABELS];

            return (
              <div key={category} className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
                {/* Category Header */}
                <div className="bg-zinc-800/50 px-6 py-4 border-b border-zinc-700">
                  <h2 className="text-xl font-bold text-white">{categoryLabel}</h2>
                </div>

                {/* Forum List */}
                <div className="divide-y divide-zinc-800">
                  {categoryForums?.map((forum) => (
                    <Link
                      key={forum.id}
                      href={`/forums/${forum.id}`}
                      className="block px-6 py-5 hover:bg-zinc-800/30 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-white hover:text-[#00ff88] transition-colors">
                              {forum.name}
                            </h3>
                            {forum.min_reputation_to_post > 0 && (
                              <span className="text-xs bg-yellow-500/10 text-yellow-400 px-2 py-1 rounded">
                                Min Rep: {forum.min_reputation_to_post}
                              </span>
                            )}
                          </div>
                          <p className="text-zinc-400 text-sm">{forum.description}</p>
                        </div>

                        <div className="ml-6 text-right">
                          <div className="text-2xl font-bold text-[#00ff88]">{forum.post_count}</div>
                          <div className="text-xs text-zinc-500">Posts</div>
                        </div>
                      </div>

                      {forum.last_post_at && (
                        <div className="mt-3 text-xs text-zinc-500">
                          Last activity: {new Date(forum.last_post_at).toLocaleDateString()}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {(!forums || forums.length === 0) && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-white mb-2">No forums yet</h3>
            <p className="text-zinc-400">Forums will appear here once they are created.</p>
          </div>
        )}
      </div>
    </div>
  );
}
