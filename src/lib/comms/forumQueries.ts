// SuiGuard Forum Query Functions
// Fetch forum data from the blockchain

import { suiClient } from '../sui/client';
import { downloadFromWalrus } from '../walrus/client';
import { Forum, Post, Reply, PostContent, ReplyContent } from './types';
import { COMMS_PACKAGE_ID, COMMS_SHARED_OBJECTS } from '../constants';

/**
 * Fetch all forums
 */
export async function fetchForums(): Promise<Forum[]> {
  try {
    // Query the ForumRegistry to get category -> forum ID mappings
    const registry = await suiClient.getObject({
      id: COMMS_SHARED_OBJECTS.FORUM_REGISTRY,
      options: {
        showContent: true,
      },
    });

    if (!registry.data?.content || !('fields' in registry.data.content)) {
      return [];
    }

    const registryFields = registry.data.content.fields as any;
    const categoryForumsTable = registryFields.category_forums;

    // The category_forums is a Table<u8, ID>
    // We need to get dynamic fields from this table
    const tableId = categoryForumsTable.fields?.id?.id;

    if (!tableId) {
      console.log('No table ID found in ForumRegistry');
      return [];
    }

    // Get all dynamic fields (category -> forum ID mappings)
    const dynamicFields = await suiClient.getDynamicFields({
      parentId: tableId,
    });

    const forums: Forum[] = [];

    // Fetch each forum object
    for (const field of dynamicFields.data) {
      try {
        const fieldData = await suiClient.getDynamicFieldObject({
          parentId: tableId,
          name: field.name,
        });

        if (fieldData.data?.content && 'fields' in fieldData.data.content) {
          const forumId = (fieldData.data.content.fields as any).value;

          // Fetch the actual Forum object
          const forumObj = await suiClient.getObject({
            id: forumId,
            options: {
              showContent: true,
            },
          });

          if (forumObj.data?.content && 'fields' in forumObj.data.content) {
            const fields = forumObj.data.content.fields as any;

            forums.push({
              id: fields.id.id,
              category: Number(fields.category),
              name: fields.name,
              description: fields.description,
              created_at: Number(fields.created_at),
              moderators: fields.moderators || [],
              min_reputation_to_post: Number(fields.min_reputation_to_post),
              post_count: Number(fields.post_count),
              last_post_at: fields.last_post_at ? Number(fields.last_post_at) : undefined,
            });
          }
        }
      } catch (err) {
        console.error('Error fetching individual forum:', err);
      }
    }

    // Sort by category
    return forums.sort((a, b) => a.category - b.category);
  } catch (error) {
    console.error('Error fetching forums:', error);
    return [];
  }
}

/**
 * Fetch a single forum by ID
 */
export async function fetchForum(forumId: string): Promise<Forum | null> {
  try {
    const result = await suiClient.getObject({
      id: forumId,
      options: {
        showContent: true,
      },
    });

    if (result.data?.content && 'fields' in result.data.content) {
      const fields = result.data.content.fields as any;

      return {
        id: fields.id.id,
        category: Number(fields.category),
        name: fields.name,
        description: fields.description,
        created_at: Number(fields.created_at),
        moderators: fields.moderators || [],
        min_reputation_to_post: Number(fields.min_reputation_to_post),
        post_count: Number(fields.post_count),
        last_post_at: fields.last_post_at ? Number(fields.last_post_at) : undefined,
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching forum:', error);
    return null;
  }
}

/**
 * Fetch posts for a forum
 */
export async function fetchForumPosts(
  forumId: string,
  limit: number = 50
): Promise<Post[]> {
  try {
    // Query PostCreated events
    const result = await suiClient.queryEvents({
      query: {
        MoveEventType: `${COMMS_PACKAGE_ID}::forum_events::PostCreated`,
      },
      limit,
      order: 'descending',
    });

    const posts: Post[] = [];

    for (const event of result.data) {
      const parsedEvent = event.parsedJson as any;

      if (parsedEvent.forum_id === forumId) {
        // Fetch the actual post object
        const postObj = await suiClient.getObject({
          id: parsedEvent.post_id,
          options: {
            showContent: true,
          },
        });

        if (postObj.data?.content && 'fields' in postObj.data.content) {
          const fields = postObj.data.content.fields as any;

          posts.push({
            id: fields.id.id,
            forum_id: fields.forum_id,
            author: fields.author,
            title: fields.title,
            walrus_blob_id: fields.walrus_blob_id,
            created_at: Number(fields.created_at),
            updated_at: Number(fields.updated_at),
            status: Number(fields.status),
            reply_count: Number(fields.reply_count),
            upvotes: Number(fields.upvotes),
            tags: fields.tags || [],
            last_reply_at: fields.last_reply_at ? Number(fields.last_reply_at) : undefined,
          });
        }
      }
    }

    // Sort by created_at descending (pinned posts should be first in UI)
    return posts.sort((a, b) => b.created_at - a.created_at);
  } catch (error) {
    console.error('Error fetching forum posts:', error);
    return [];
  }
}

/**
 * Fetch a single post by ID
 */
export async function fetchPost(postId: string): Promise<Post | null> {
  try {
    const result = await suiClient.getObject({
      id: postId,
      options: {
        showContent: true,
      },
    });

    if (result.data?.content && 'fields' in result.data.content) {
      const fields = result.data.content.fields as any;

      return {
        id: fields.id.id,
        forum_id: fields.forum_id,
        author: fields.author,
        title: fields.title,
        walrus_blob_id: fields.walrus_blob_id,
        created_at: Number(fields.created_at),
        updated_at: Number(fields.updated_at),
        status: Number(fields.status),
        reply_count: Number(fields.reply_count),
        upvotes: Number(fields.upvotes),
        tags: fields.tags || [],
        last_reply_at: fields.last_reply_at ? Number(fields.last_reply_at) : undefined,
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching post:', error);
    return null;
  }
}

/**
 * Fetch post content from Walrus
 */
export async function fetchPostContent(
  walrusBlobId: string | Uint8Array | number[]
): Promise<PostContent | null> {
  try {
    // Convert string to Uint8Array if needed
    const blobIdBytes = typeof walrusBlobId === 'string'
      ? new TextEncoder().encode(walrusBlobId)
      : walrusBlobId;

    const content = await downloadFromWalrus<PostContent>(blobIdBytes);
    return content;
  } catch (error) {
    console.error('Error fetching post content from Walrus:', error);
    return null;
  }
}

/**
 * Fetch replies for a post
 */
export async function fetchPostReplies(
  postId: string,
  limit: number = 100
): Promise<Reply[]> {
  try {
    // Query ReplyPosted events
    const result = await suiClient.queryEvents({
      query: {
        MoveEventType: `${COMMS_PACKAGE_ID}::forum_events::ReplyPosted`,
      },
      limit,
      order: 'ascending',
    });

    const replies: Reply[] = [];

    for (const event of result.data) {
      const parsedEvent = event.parsedJson as any;

      if (parsedEvent.post_id === postId) {
        // Fetch the actual reply object
        const replyObj = await suiClient.getObject({
          id: parsedEvent.reply_id,
          options: {
            showContent: true,
          },
        });

        if (replyObj.data?.content && 'fields' in replyObj.data.content) {
          const fields = replyObj.data.content.fields as any;

          replies.push({
            id: fields.id.id,
            post_id: fields.post_id,
            author: fields.author,
            walrus_blob_id: fields.walrus_blob_id,
            created_at: Number(fields.created_at),
            updated_at: Number(fields.updated_at),
            upvotes: Number(fields.upvotes),
            parent_reply_id: fields.parent_reply_id || undefined,
          });
        }
      }
    }

    return replies.sort((a, b) => a.created_at - b.created_at);
  } catch (error) {
    console.error('Error fetching post replies:', error);
    return [];
  }
}

/**
 * Fetch reply content from Walrus
 */
export async function fetchReplyContent(
  walrusBlobId: string | Uint8Array | number[]
): Promise<ReplyContent | null> {
  try {
    // Convert string to Uint8Array if needed
    const blobIdBytes = typeof walrusBlobId === 'string'
      ? new TextEncoder().encode(walrusBlobId)
      : walrusBlobId;

    const content = await downloadFromWalrus<ReplyContent>(blobIdBytes);
    return content;
  } catch (error) {
    console.error('Error fetching reply content from Walrus:', error);
    return null;
  }
}

/**
 * Check if user has upvoted a post
 */
export async function hasUserUpvotedPost(
  postId: string,
  userAddress: string
): Promise<boolean> {
  try {
    // Query the VoteRecord to check if user has upvoted
    const voteRecord = await suiClient.getObject({
      id: COMMS_SHARED_OBJECTS.VOTE_RECORD,
      options: {
        showContent: true,
      },
    });

    if (voteRecord.data?.content && 'fields' in voteRecord.data.content) {
      const fields = voteRecord.data.content.fields as any;
      const userUpvotes = fields.user_upvotes?.[userAddress] || [];

      return userUpvotes.includes(postId);
    }

    return false;
  } catch (error) {
    console.error('Error checking user upvote:', error);
    return false;
  }
}

/**
 * Check if user has upvoted a reply
 */
export async function hasUserUpvotedReply(
  replyId: string,
  userAddress: string
): Promise<boolean> {
  try {
    const voteRecord = await suiClient.getObject({
      id: COMMS_SHARED_OBJECTS.VOTE_RECORD,
      options: {
        showContent: true,
      },
    });

    if (voteRecord.data?.content && 'fields' in voteRecord.data.content) {
      const fields = voteRecord.data.content.fields as any;
      const userUpvotes = fields.user_upvotes?.[userAddress] || [];

      return userUpvotes.includes(replyId);
    }

    return false;
  } catch (error) {
    console.error('Error checking user upvote:', error);
    return false;
  }
}
