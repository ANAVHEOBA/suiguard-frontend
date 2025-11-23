// SuiGuard Messaging Query Functions
// Fetch messaging data from the blockchain

import { SuiClient } from '@mysten/sui/client';
import { suiClient } from '../sui/client';
import { downloadFromWalrus } from '../walrus/client';
import { Conversation, Message, MessageContent, ParsedConversation } from './types';
import { COMMS_PACKAGE_ID } from '../constants';

/**
 * Fetch user's conversations
 */
export async function fetchUserConversations(
  userAddress: string
): Promise<Conversation[]> {
  try {
    // Get all Conversation objects owned by or involving the user
    const result = await suiClient.getOwnedObjects({
      owner: userAddress,
      filter: {
        StructType: `${COMMS_PACKAGE_ID}::messaging_types::Conversation`,
      },
      options: {
        showContent: true,
        showType: true,
      },
    });

    const conversations: Conversation[] = [];

    for (const item of result.data) {
      if (item.data?.content && 'fields' in item.data.content) {
        const fields = item.data.content.fields as any;

        // VecSet is returned as an object with 'contents' field containing the array
        // Try multiple possible structures
        let participants = [];
        if (Array.isArray(fields.participants)) {
          participants = fields.participants;
        } else if (fields.participants?.contents) {
          participants = fields.participants.contents;
        } else if (fields.participants?.fields?.contents) {
          participants = fields.participants.fields.contents;
        }

        conversations.push({
          id: fields.id.id,
          conversation_type: Number(fields.conversation_type),
          participants: participants,
          created_by: fields.created_by,
          created_at: Number(fields.created_at),
          last_message_at: Number(fields.last_message_at || 0),
          message_count: Number(fields.message_count),
          title: fields.title || undefined,
          is_active: Boolean(fields.is_active),
        });
      }
    }

    // Sort by last_message_at descending
    return conversations.sort((a, b) => b.last_message_at - a.last_message_at);
  } catch (error) {
    console.error('Error fetching user conversations:', error);
    return [];
  }
}

/**
 * Fetch a single conversation by ID
 */
export async function fetchConversation(
  conversationId: string
): Promise<Conversation | null> {
  try {
    const result = await suiClient.getObject({
      id: conversationId,
      options: {
        showContent: true,
        showType: true,
      },
    });

    if (result.data?.content && 'fields' in result.data.content) {
      const fields = result.data.content.fields as any;

      // VecSet is returned as an object with 'contents' field containing the array
      // Try multiple possible structures
      let participants = [];
      if (Array.isArray(fields.participants)) {
        participants = fields.participants;
      } else if (fields.participants?.contents) {
        participants = fields.participants.contents;
      } else if (fields.participants?.fields?.contents) {
        participants = fields.participants.fields.contents;
      }

      return {
        id: fields.id.id,
        conversation_type: Number(fields.conversation_type),
        participants: participants,
        created_by: fields.created_by,
        created_at: Number(fields.created_at),
        last_message_at: Number(fields.last_message_at || 0),
        message_count: Number(fields.message_count),
        title: fields.title || undefined,
        is_active: Boolean(fields.is_active),
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return null;
  }
}

/**
 * Fetch messages for a conversation
 */
export async function fetchConversationMessages(
  conversationId: string,
  limit: number = 50
): Promise<Message[]> {
  try {
    // Query all Message objects for this conversation
    // Note: This might need to use a custom indexer or dynamic fields
    // depending on how messages are stored in the contract

    const result = await suiClient.queryEvents({
      query: {
        MoveEventType: `${COMMS_PACKAGE_ID}::messaging_events::MessageSent`,
      },
      limit,
      order: 'descending',
    });

    const messages: Message[] = [];

    for (const event of result.data) {
      const parsedEvent = event.parsedJson as any;

      if (parsedEvent.conversation_id === conversationId) {
        // Fetch the actual message object
        const messageObj = await suiClient.getObject({
          id: parsedEvent.message_id,
          options: {
            showContent: true,
          },
        });

        if (messageObj.data?.content && 'fields' in messageObj.data.content) {
          const fields = messageObj.data.content.fields as any;

          messages.push({
            id: fields.id.id,
            conversation_id: fields.conversation_id,
            sender: fields.sender,
            walrus_blob_id: fields.walrus_blob_id,
            seal_policy_id: fields.seal_policy_id || undefined,
            sent_at: Number(fields.sent_at),
            status: Number(fields.status),
            read_by: fields.read_by || [],
          });
        }
      }
    }

    return messages.sort((a, b) => a.sent_at - b.sent_at);
  } catch (error) {
    console.error('Error fetching conversation messages:', error);
    return [];
  }
}

/**
 * Fetch message content from Walrus
 */
export async function fetchMessageContent(
  walrusBlobId: string | Uint8Array | number[]
): Promise<MessageContent | null> {
  try {
    console.log('🔍 fetchMessageContent called with:', walrusBlobId);
    console.log('🔍 Type:', typeof walrusBlobId, 'Is array:', Array.isArray(walrusBlobId));

    // If it's already a string, just decode and re-encode it
    // If it's a number[] or Uint8Array, pass it directly
    let blobIdBytes: Uint8Array | number[];

    if (typeof walrusBlobId === 'string') {
      // String blob ID - encode to bytes
      blobIdBytes = new TextEncoder().encode(walrusBlobId);
    } else if (Array.isArray(walrusBlobId)) {
      // number[] from Sui - use directly
      blobIdBytes = walrusBlobId;
    } else {
      // Uint8Array - use directly
      blobIdBytes = walrusBlobId;
    }

    console.log('🔍 Calling downloadFromWalrus with bytes:', blobIdBytes);
    const content = await downloadFromWalrus<MessageContent>(blobIdBytes);
    console.log('✅ Downloaded content:', content);
    return content;
  } catch (error) {
    console.error('❌ Error fetching message content from Walrus:', error);
    return null;
  }
}

/**
 * Fetch a single message by ID
 */
export async function fetchMessage(messageId: string): Promise<Message | null> {
  try {
    const result = await suiClient.getObject({
      id: messageId,
      options: {
        showContent: true,
      },
    });

    if (result.data?.content && 'fields' in result.data.content) {
      const fields = result.data.content.fields as any;

      return {
        id: fields.id.id,
        conversation_id: fields.conversation_id,
        sender: fields.sender,
        walrus_blob_id: fields.walrus_blob_id,
        seal_policy_id: fields.seal_policy_id || undefined,
        sent_at: Number(fields.sent_at),
        status: Number(fields.status),
        read_by: fields.read_by || [],
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching message:', error);
    return null;
  }
}

/**
 * Check if there are unread messages in a conversation for a user
 */
export async function hasUnreadMessages(
  conversationId: string,
  userAddress: string
): Promise<boolean> {
  try {
    const messages = await fetchConversationMessages(conversationId);

    return messages.some(
      (msg) => msg.sender !== userAddress && !msg.read_by.includes(userAddress)
    );
  } catch (error) {
    console.error('Error checking unread messages:', error);
    return false;
  }
}

/**
 * Get unread message count for a conversation
 */
export async function getUnreadCount(
  conversationId: string,
  userAddress: string
): Promise<number> {
  try {
    const messages = await fetchConversationMessages(conversationId);

    return messages.filter(
      (msg) => msg.sender !== userAddress && !msg.read_by.includes(userAddress)
    ).length;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
}
