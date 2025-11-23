// SuiGuard Forum Transaction Builders
// Build transactions for forum operations

import { Transaction } from '@mysten/sui/transactions';
import { COMMS_PACKAGE_ID, COMMS_SHARED_OBJECTS, SUI_CLOCK } from '../constants';
import { uploadToWalrus } from '../walrus/client';
import { PostContent, ReplyContent } from './types';

/**
 * Build a transaction to create a new forum (admin only)
 */
export async function buildCreateForumTransaction(
  category: number,
  name: string,
  description: string,
  minReputationToPost: number
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::create_forum`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.FORUM_REGISTRY),
      tx.pure.u8(category),
      tx.pure.string(name),
      tx.pure.string(description),
      tx.pure.u64(minReputationToPost),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to create a new post
 */
export async function buildCreatePostTransaction(
  forumId: string,
  profileId: string,
  title: string,
  content: PostContent,
  tags: string[]
): Promise<Transaction> {
  // Upload post content to Walrus
  const walrusBlobIdBytes = await uploadToWalrus(JSON.stringify(content));

  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::create_post`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.FORUM_REGISTRY),
      tx.object(forumId),
      tx.object(profileId),
      tx.pure.string(title),
      tx.pure.vector('u8', Array.from(walrusBlobIdBytes)),
      tx.pure.vector('string', tags),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to reply to a post
 */
export async function buildReplyToPostTransaction(
  postId: string,
  content: ReplyContent
): Promise<Transaction> {
  // Upload reply content to Walrus
  const walrusBlobIdBytes = await uploadToWalrus(JSON.stringify(content));

  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::reply_to_post`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.FORUM_REGISTRY),
      tx.object(postId),
      tx.pure.vector('u8', Array.from(walrusBlobIdBytes)),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to reply to a reply (nested reply)
 */
export async function buildReplyToReplyTransaction(
  postId: string,
  parentReplyId: string,
  content: ReplyContent
): Promise<Transaction> {
  // Upload reply content to Walrus
  const walrusBlobIdBytes = await uploadToWalrus(JSON.stringify(content));

  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::reply_to_reply`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.FORUM_REGISTRY),
      tx.object(postId),
      tx.pure.id(parentReplyId),
      tx.pure.vector('u8', Array.from(walrusBlobIdBytes)),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to upvote a post
 */
export async function buildUpvotePostTransaction(
  postId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::upvote_post`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.VOTE_RECORD),
      tx.object(postId),
    ],
  });

  return tx;
}

/**
 * Build a transaction to remove upvote from a post
 */
export async function buildRemovePostUpvoteTransaction(
  postId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::remove_post_upvote`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.VOTE_RECORD),
      tx.object(postId),
    ],
  });

  return tx;
}

/**
 * Build a transaction to upvote a reply
 */
export async function buildUpvoteReplyTransaction(
  replyId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::upvote_reply`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.VOTE_RECORD),
      tx.object(replyId),
    ],
  });

  return tx;
}

/**
 * Build a transaction to remove upvote from a reply
 */
export async function buildRemoveReplyUpvoteTransaction(
  replyId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::remove_reply_upvote`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.VOTE_RECORD),
      tx.object(replyId),
    ],
  });

  return tx;
}

/**
 * Build a transaction to lock a post (moderator only)
 */
export async function buildLockPostTransaction(
  forumId: string,
  postId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::lock_post`,
    arguments: [
      tx.object(forumId),
      tx.object(postId),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to delete a post (moderator only)
 */
export async function buildDeletePostTransaction(
  forumId: string,
  postId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::delete_post`,
    arguments: [
      tx.object(forumId),
      tx.object(postId),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to pin a post (moderator only)
 */
export async function buildPinPostTransaction(
  forumId: string,
  postId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::pin_post`,
    arguments: [
      tx.object(forumId),
      tx.object(postId),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to add a moderator to a forum
 */
export async function buildAddModeratorTransaction(
  forumId: string,
  newModeratorAddress: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::add_moderator`,
    arguments: [
      tx.object(forumId),
      tx.pure.address(newModeratorAddress),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to remove a moderator from a forum
 */
export async function buildRemoveModeratorTransaction(
  forumId: string,
  moderatorAddress: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::forum_api::remove_moderator`,
    arguments: [
      tx.object(forumId),
      tx.pure.address(moderatorAddress),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}
