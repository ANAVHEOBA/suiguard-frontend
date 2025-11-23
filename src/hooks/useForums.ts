// React Query hooks for SuiGuard Forums

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import {
  buildCreateForumTransaction,
  buildCreatePostTransaction,
  buildReplyToPostTransaction,
  buildReplyToReplyTransaction,
  buildUpvotePostTransaction,
  buildRemovePostUpvoteTransaction,
  buildUpvoteReplyTransaction,
  buildRemoveReplyUpvoteTransaction,
  buildLockPostTransaction,
  buildDeletePostTransaction,
  buildPinPostTransaction,
  buildAddModeratorTransaction,
  buildRemoveModeratorTransaction,
} from '@/lib/comms/forumTransactions';
import {
  fetchForums,
  fetchForum,
  fetchForumPosts,
  fetchPost,
  fetchPostContent,
  fetchPostReplies,
  fetchReplyContent,
  hasUserUpvotedPost,
  hasUserUpvotedReply,
} from '@/lib/comms/forumQueries';
import { CreatePostInput, CreateReplyInput } from '@/lib/comms/types';

/**
 * Hook to fetch all forums
 */
export function useForums() {
  return useQuery({
    queryKey: ['forums'],
    queryFn: fetchForums,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch a single forum
 */
export function useForum(forumId?: string) {
  return useQuery({
    queryKey: ['forum', forumId],
    queryFn: () => {
      if (!forumId) throw new Error('No forum ID');
      return fetchForum(forumId);
    },
    enabled: !!forumId,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook to fetch posts for a forum
 */
export function useForumPosts(forumId?: string) {
  return useQuery({
    queryKey: ['forumPosts', forumId],
    queryFn: () => {
      if (!forumId) throw new Error('No forum ID');
      return fetchForumPosts(forumId);
    },
    enabled: !!forumId,
    staleTime: 30_000, // 30 seconds
    refetchInterval: 60_000, // Refetch every minute
  });
}

/**
 * Hook to fetch a single post
 */
export function usePost(postId?: string) {
  return useQuery({
    queryKey: ['post', postId],
    queryFn: () => {
      if (!postId) throw new Error('No post ID');
      return fetchPost(postId);
    },
    enabled: !!postId,
    staleTime: 30_000,
  });
}

/**
 * Hook to fetch post content from Walrus
 * Accepts blob ID as string, Uint8Array, or number array
 */
export function usePostContent(walrusBlobId?: string | Uint8Array | number[]) {
  // Convert to string for query key (for caching consistency)
  const blobIdKey = walrusBlobId
    ? (typeof walrusBlobId === 'string'
        ? walrusBlobId
        : new TextDecoder().decode(
            walrusBlobId instanceof Uint8Array
              ? walrusBlobId
              : new Uint8Array(walrusBlobId)
          ))
    : undefined;

  return useQuery({
    queryKey: ['postContent', blobIdKey],
    queryFn: () => {
      if (!walrusBlobId) throw new Error('No Walrus blob ID');
      return fetchPostContent(walrusBlobId);
    },
    enabled: !!walrusBlobId,
    staleTime: Infinity, // Content doesn't change
  });
}

/**
 * Hook to fetch replies for a post
 */
export function usePostReplies(postId?: string) {
  return useQuery({
    queryKey: ['postReplies', postId],
    queryFn: () => {
      if (!postId) throw new Error('No post ID');
      return fetchPostReplies(postId);
    },
    enabled: !!postId,
    staleTime: 30_000,
  });
}

/**
 * Hook to fetch reply content from Walrus
 * Accepts blob ID as string, Uint8Array, or number array
 */
export function useReplyContent(walrusBlobId?: string | Uint8Array | number[]) {
  // Convert to string for query key (for caching consistency)
  const blobIdKey = walrusBlobId
    ? (typeof walrusBlobId === 'string'
        ? walrusBlobId
        : new TextDecoder().decode(
            walrusBlobId instanceof Uint8Array
              ? walrusBlobId
              : new Uint8Array(walrusBlobId)
          ))
    : undefined;

  return useQuery({
    queryKey: ['replyContent', blobIdKey],
    queryFn: () => {
      if (!walrusBlobId) throw new Error('No Walrus blob ID');
      return fetchReplyContent(walrusBlobId);
    },
    enabled: !!walrusBlobId,
    staleTime: Infinity,
  });
}

/**
 * Hook to check if user has upvoted a post
 */
export function useHasUpvotedPost(postId?: string) {
  const account = useCurrentAccount();

  return useQuery({
    queryKey: ['hasUpvotedPost', postId, account?.address],
    queryFn: () => {
      if (!postId || !account?.address) throw new Error('Missing parameters');
      return hasUserUpvotedPost(postId, account.address);
    },
    enabled: !!postId && !!account?.address,
    staleTime: 30_000,
  });
}

/**
 * Hook to create a new forum (admin only)
 */
export function useCreateForum() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      category: number;
      name: string;
      description: string;
      minReputation: number;
    }) => {
      const tx = await buildCreateForumTransaction(
        input.category,
        input.name,
        input.description,
        input.minReputation
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forums'] });
    },
  });
}

/**
 * Hook to create a new post
 */
export function useCreatePost() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePostInput & { profileId: string }) => {
      const tx = await buildCreatePostTransaction(
        input.forumId,
        input.profileId,
        input.title,
        input.content,
        input.tags
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts', variables.forumId] });
      queryClient.invalidateQueries({ queryKey: ['forum', variables.forumId] });
    },
  });
}

/**
 * Hook to reply to a post
 */
export function useReplyToPost() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReplyInput) => {
      const tx = await buildReplyToPostTransaction(input.postId, input.content);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['postReplies', variables.postId] });
      queryClient.invalidateQueries({ queryKey: ['post', variables.postId] });
    },
  });
}

/**
 * Hook to reply to a reply (nested reply)
 */
export function useReplyToReply() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReplyInput) => {
      if (!input.parentReplyId) throw new Error('Parent reply ID required');

      const tx = await buildReplyToReplyTransaction(
        input.postId,
        input.parentReplyId,
        input.content
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['postReplies', variables.postId] });
      queryClient.invalidateQueries({ queryKey: ['post', variables.postId] });
    },
  });
}

/**
 * Hook to upvote a post
 */
export function useUpvotePost() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const tx = await buildUpvotePostTransaction(postId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, postId) => {
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['hasUpvotedPost', postId] });
    },
  });
}

/**
 * Hook to remove upvote from a post
 */
export function useRemovePostUpvote() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const tx = await buildRemovePostUpvoteTransaction(postId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, postId) => {
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['hasUpvotedPost', postId] });
    },
  });
}

/**
 * Hook to upvote a reply
 */
export function useUpvoteReply() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { replyId: string; postId: string }) => {
      const tx = await buildUpvoteReplyTransaction(input.replyId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['postReplies', variables.postId] });
    },
  });
}

/**
 * Hook to lock a post (moderator only)
 */
export function useLockPost() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { forumId: string; postId: string }) => {
      const tx = await buildLockPostTransaction(input.forumId, input.postId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['post', variables.postId] });
    },
  });
}

/**
 * Hook to pin a post (moderator only)
 */
export function usePinPost() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { forumId: string; postId: string }) => {
      const tx = await buildPinPostTransaction(input.forumId, input.postId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['post', variables.postId] });
      queryClient.invalidateQueries({ queryKey: ['forumPosts', variables.forumId] });
    },
  });
}
