'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useForum, useForumPosts, useCreatePost } from '@/hooks/useForums';
import { useProfile, useCreateProfile } from '@/hooks/useProfile';
import { POST_STATUS, POST_STATUS_LABELS } from '@/lib/constants';
import Link from 'next/link';
import { PostContent } from '@/lib/comms/types';

export default function ForumDetailPage() {
  const params = useParams();
  const router = useRouter();
  const account = useCurrentAccount();
  const forumId = params.id as string;

  const { data: forum, isLoading: forumLoading } = useForum(forumId);
  const { data: posts, isLoading: postsLoading } = useForumPosts(forumId);
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { mutateAsync: createPost, isPending: isCreating } = useCreatePost();
  const { mutateAsync: createProfile, isPending: isCreatingProfile } = useCreateProfile();

  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    body: '',
    tags: '',
  });

  const handleCreateProfile = async () => {
    try {
      await createProfile();
      alert('Profile created successfully! You can now create posts.');
    } catch (error: any) {
      console.error('Error creating profile:', error);
      alert('Failed to create profile: ' + error.message);
    }
  };

  const handleCreatePost = async () => {
    if (!account?.address || !newPost.title.trim() || !newPost.body.trim()) {
      alert('Please fill in all fields and connect your wallet');
      return;
    }

    if (!profile?.id) {
      alert('Please create a researcher profile first');
      return;
    }

    try {
      const content: PostContent = {
        body: newPost.body,
      };

      const tags = newPost.tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      await createPost({
        forumId,
        profileId: profile.id,
        title: newPost.title,
        content,
        tags,
      });

      setNewPost({ title: '', body: '', tags: '' });
      setShowCreatePost(false);
      alert('Post created successfully!');
    } catch (error: any) {
      console.error('Error creating post:', error);
      alert('Failed to create post: ' + error.message);
    }
  };

  if (forumLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00ff88]"></div>
          <p className="mt-4 text-zinc-400">Loading forum...</p>
        </div>
      </div>
    );
  }

  if (!forum) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Forum not found</h1>
          <Link href="/forums" className="text-[#00ff88] hover:underline">
            ← Back to forums
          </Link>
        </div>
      </div>
    );
  }

  // Separate pinned and regular posts
  const pinnedPosts = posts?.filter((p) => p.status === POST_STATUS.PINNED) || [];
  const regularPosts = posts?.filter((p) => p.status !== POST_STATUS.PINNED) || [];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/forums" className="text-zinc-400 hover:text-[#00ff88] transition-colors">
            ← Back to Forums
          </Link>
        </div>

        {/* Forum Header */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-8 mb-8">
          <h1 className="text-4xl font-bold mb-4">{forum.name}</h1>
          <p className="text-zinc-400 text-lg mb-6">{forum.description}</p>

          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <div>
              <span className="font-semibold text-white">{forum.post_count}</span> Posts
            </div>
            {forum.min_reputation_to_post > 0 && (
              <div className="bg-yellow-500/10 text-yellow-400 px-3 py-1 rounded">
                Min Reputation: {forum.min_reputation_to_post}
              </div>
            )}
          </div>

          {/* Create Post / Profile Buttons */}
          {account && (
            <div className="mt-6">
              {profileLoading ? (
                <div className="text-zinc-400">Loading profile...</div>
              ) : profile ? (
                <button
                  onClick={() => setShowCreatePost(!showCreatePost)}
                  className="px-6 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors"
                >
                  + Create New Post
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 text-yellow-400 text-sm">
                    You need to create a researcher profile before you can post in forums.
                  </div>
                  <button
                    onClick={handleCreateProfile}
                    disabled={isCreatingProfile}
                    className="px-6 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isCreatingProfile ? 'Creating Profile...' : 'Create Researcher Profile'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Create Post Form */}
        {showCreatePost && account && profile && (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-8">
            <h2 className="text-2xl font-bold mb-6">Create New Post</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Title *</label>
                <input
                  type="text"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
                  placeholder="Post title..."
                  maxLength={200}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Content *</label>
                <textarea
                  value={newPost.body}
                  onChange={(e) => setNewPost({ ...newPost, body: e.target.value })}
                  rows={8}
                  className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
                  placeholder="Write your post content..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newPost.tags}
                  onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
                  placeholder="security, smart-contracts, tutorial"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleCreatePost}
                  disabled={isCreating}
                  className="px-6 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Post'}
                </button>
                <button
                  onClick={() => setShowCreatePost(false)}
                  className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pinned Posts */}
        {pinnedPosts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span>📌</span> Pinned Posts
            </h2>
            <div className="space-y-4">
              {pinnedPosts.map((post) => (
                <PostCard key={post.id} post={post} isPinned />
              ))}
            </div>
          </div>
        )}

        {/* Regular Posts */}
        <div>
          <h2 className="text-xl font-bold mb-4">All Posts</h2>

          {postsLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00ff88]"></div>
            </div>
          ) : regularPosts.length === 0 ? (
            <div className="text-center py-12 bg-zinc-900/30 border border-zinc-800 rounded-xl">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-semibold text-white mb-2">No posts yet</h3>
              <p className="text-zinc-400">Be the first to start a discussion!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {regularPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Post Card Component
function PostCard({ post, isPinned }: { post: any; isPinned?: boolean }) {
  const isLocked = post.status === POST_STATUS.LOCKED;
  const isDeleted = post.status === POST_STATUS.DELETED;

  if (isDeleted) return null;

  return (
    <Link
      href={`/forums/posts/${post.id}`}
      className="block bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            {isPinned && <span className="text-lg">📌</span>}
            {isLocked && <span className="text-lg">🔒</span>}
            <h3 className="text-xl font-semibold text-white hover:text-[#00ff88] transition-colors">
              {post.title}
            </h3>
          </div>

          <div className="flex items-center gap-4 text-sm text-zinc-500 mb-3">
            <span>by {post.author.slice(0, 8)}...{post.author.slice(-6)}</span>
            <span>•</span>
            <span>{new Date(post.created_at).toLocaleDateString()}</span>
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {post.tags.map((tag: string, i: number) => (
                <span
                  key={i}
                  className="text-xs bg-[#00ff88]/10 text-[#00ff88] px-2 py-1 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="ml-6 flex flex-col items-end gap-4">
          <div className="text-right">
            <div className="text-2xl font-bold text-[#00ff88]">{post.upvotes}</div>
            <div className="text-xs text-zinc-500">Upvotes</div>
          </div>

          <div className="text-right">
            <div className="text-lg font-semibold text-white">{post.reply_count}</div>
            <div className="text-xs text-zinc-500">Replies</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
