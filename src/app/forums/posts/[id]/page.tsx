'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useCurrentAccount } from '@mysten/dapp-kit';
import {
  usePost,
  usePostContent,
  usePostReplies,
  useReplyToPost,
  useUpvotePost,
  useRemovePostUpvote,
  useHasUpvotedPost,
} from '@/hooks/useForums';
import { POST_STATUS } from '@/lib/constants';
import Link from 'next/link';
import { ReplyContent } from '@/lib/comms/types';

export default function PostDetailPage() {
  const params = useParams();
  const account = useCurrentAccount();
  const postId = params.id as string;

  const { data: post } = usePost(postId);
  const { data: postContent } = usePostContent(post?.walrus_blob_id);
  const { data: replies } = usePostReplies(postId);
  const { data: hasUpvoted } = useHasUpvotedPost(postId);

  const { mutateAsync: replyToPost, isPending: isReplying } = useReplyToPost();
  const { mutateAsync: upvotePost } = useUpvotePost();
  const { mutateAsync: removeUpvote } = useRemovePostUpvote();

  const [replyText, setReplyText] = useState('');
  const [showReplyForm, setShowReplyForm] = useState(false);

  const handleReply = async () => {
    if (!replyText.trim()) {
      alert('Please enter a reply');
      return;
    }

    try {
      const content: ReplyContent = {
        body: replyText,
      };

      await replyToPost({
        postId,
        content,
      });

      setReplyText('');
      setShowReplyForm(false);
      alert('Reply posted successfully!');
    } catch (error: any) {
      console.error('Error posting reply:', error);
      alert('Failed to post reply: ' + error.message);
    }
  };

  const handleUpvote = async () => {
    if (!account) {
      alert('Please connect your wallet');
      return;
    }

    try {
      if (hasUpvoted) {
        await removeUpvote(postId);
      } else {
        await upvotePost(postId);
      }
    } catch (error: any) {
      console.error('Error toggling upvote:', error);
      alert('Failed to toggle upvote: ' + error.message);
    }
  };

  if (!post) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00ff88]"></div>
          <p className="mt-4 text-zinc-400">Loading post...</p>
        </div>
      </div>
    );
  }

  const isLocked = post.status === POST_STATUS.LOCKED;
  const isDeleted = post.status === POST_STATUS.DELETED;

  if (isDeleted) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Post has been deleted</h1>
          <Link href={`/forums/${post.forum_id}`} className="text-[#00ff88] hover:underline">
            ← Back to forum
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href={`/forums/${post.forum_id}`} className="text-zinc-400 hover:text-[#00ff88] transition-colors">
            ← Back to Forum
          </Link>
        </div>

        {/* Post */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-8 mb-8">
          {/* Post Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                {post.status === POST_STATUS.PINNED && <span className="text-2xl">📌</span>}
                {isLocked && <span className="text-2xl">🔒</span>}
                <h1 className="text-3xl font-bold">{post.title}</h1>
              </div>

              <div className="flex items-center gap-4 text-sm text-zinc-500">
                <span className="font-mono">
                  {post.author.slice(0, 8)}...{post.author.slice(-6)}
                </span>
                <span>•</span>
                <span>{new Date(post.created_at).toLocaleTimeString()} on {new Date(post.created_at).toLocaleDateString()}</span>
              </div>

              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {post.tags.map((tag: string, i: number) => (
                    <span
                      key={i}
                      className="text-xs bg-[#00ff88]/10 text-[#00ff88] px-3 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Upvote Button */}
            <button
              onClick={handleUpvote}
              disabled={!account}
              className={`flex flex-col items-center gap-2 px-6 py-4 rounded-lg border-2 transition-all ${
                hasUpvoted
                  ? 'bg-[#00ff88]/20 border-[#00ff88] text-[#00ff88]'
                  : 'bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:border-zinc-600'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
              </svg>
              <span className="text-2xl font-bold">{post.upvotes}</span>
            </button>
          </div>

          {/* Post Content */}
          <div className="prose prose-invert max-w-none">
            {postContent ? (
              <div className="text-zinc-300 whitespace-pre-wrap">
                {postContent.body}
              </div>
            ) : (
              <div className="text-zinc-500 italic">Loading content...</div>
            )}
          </div>
        </div>

        {/* Reply Form */}
        {!isLocked && account && (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">Post a Reply</h2>

            {showReplyForm ? (
              <div className="space-y-4">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
                  placeholder="Write your reply..."
                />

                <div className="flex gap-4">
                  <button
                    onClick={handleReply}
                    disabled={isReplying}
                    className="px-6 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isReplying ? 'Posting...' : 'Post Reply'}
                  </button>
                  <button
                    onClick={() => setShowReplyForm(false)}
                    className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowReplyForm(true)}
                className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-colors"
              >
                Write a Reply
              </button>
            )}
          </div>
        )}

        {isLocked && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-8 text-center">
            <span className="text-2xl mr-2">🔒</span>
            <span className="text-yellow-400">This post is locked. No new replies can be added.</span>
          </div>
        )}

        {/* Replies */}
        <div>
          <h2 className="text-2xl font-bold mb-6">
            Replies ({post.reply_count})
          </h2>

          {replies && replies.length > 0 ? (
            <div className="space-y-4">
              {replies.map((reply) => (
                <ReplyCard key={reply.id} reply={reply} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-zinc-900/30 border border-zinc-800 rounded-xl">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-lg font-semibold text-white mb-2">No replies yet</h3>
              <p className="text-zinc-400">Be the first to reply!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Reply Card Component
function ReplyCard({ reply }: { reply: any }) {
  const { data: replyContent } = usePostContent(reply.walrus_blob_id);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3 text-sm text-zinc-500">
            <span className="font-mono">
              {reply.author.slice(0, 8)}...{reply.author.slice(-6)}
            </span>
            <span>•</span>
            <span>{new Date(reply.created_at).toLocaleTimeString()} on {new Date(reply.created_at).toLocaleDateString()}</span>
          </div>

          <div className="text-zinc-300 whitespace-pre-wrap">
            {replyContent ? replyContent.body : 'Loading...'}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <svg className="w-5 h-5 text-zinc-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
          </svg>
          <span className="text-sm font-semibold text-zinc-400">{reply.upvotes}</span>
        </div>
      </div>
    </div>
  );
}
