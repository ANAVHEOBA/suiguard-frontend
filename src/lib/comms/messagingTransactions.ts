// SuiGuard Messaging Transaction Builders
// Build transactions for messaging operations

import { Transaction } from '@mysten/sui/transactions';
import { COMMS_PACKAGE_ID, COMMS_SHARED_OBJECTS, SUI_CLOCK } from '../constants';
import { uploadToWalrus } from '../walrus/client';
import { MessageContent } from './types';

/**
 * Build a transaction to create a direct conversation
 */
export async function buildCreateDirectConversationTransaction(
  recipientAddress: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::create_direct_conversation`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.CONVERSATION_REGISTRY),
      tx.pure.address(recipientAddress),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to create a group conversation
 */
export async function buildCreateGroupConversationTransaction(
  participantAddresses: string[],
  title: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::create_group_conversation`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.CONVERSATION_REGISTRY),
      tx.pure.vector('address', participantAddresses),
      tx.pure.string(title),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to send a message in a conversation
 * @param conversationId - The conversation object ID
 * @param content - The message content (will be uploaded to Walrus)
 * @param sealPolicyId - Optional Seal encryption policy ID
 */
export async function buildSendMessageTransaction(
  conversationId: string,
  content: MessageContent,
  sealPolicyId?: string
): Promise<Transaction> {
  // Upload message content to Walrus (returns Uint8Array)
  const walrusBlobIdBytes = await uploadToWalrus(JSON.stringify(content));

  const tx = new Transaction();

  // Prepare Seal policy as Option<vector<u8>>
  const sealPolicyArg = sealPolicyId
    ? tx.pure.option('vector<u8>', Array.from(new TextEncoder().encode(sealPolicyId)))
    : tx.pure.option('vector<u8>', null);

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::send_message`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.CONVERSATION_REGISTRY),
      tx.object(conversationId),
      tx.pure.vector('u8', Array.from(walrusBlobIdBytes)),
      sealPolicyArg,
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to mark a message as read
 */
export async function buildMarkMessageAsReadTransaction(
  messageId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::mark_as_read`,
    arguments: [tx.object(messageId)],
  });

  return tx;
}

/**
 * Build a transaction to add a participant to a group conversation
 */
export async function buildAddGroupParticipantTransaction(
  conversationId: string,
  newParticipantAddress: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::add_group_participant`,
    arguments: [
      tx.object(COMMS_SHARED_OBJECTS.CONVERSATION_REGISTRY),
      tx.object(conversationId),
      tx.pure.address(newParticipantAddress),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to leave a conversation
 */
export async function buildLeaveConversationTransaction(
  conversationId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::leave_conversation`,
    arguments: [
      tx.object(conversationId),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}

/**
 * Build a transaction to deactivate a conversation (creator only)
 */
export async function buildDeactivateConversationTransaction(
  conversationId: string
): Promise<Transaction> {
  const tx = new Transaction();

  tx.moveCall({
    target: `${COMMS_PACKAGE_ID}::messaging_api::deactivate_conversation`,
    arguments: [
      tx.object(conversationId),
      tx.object(SUI_CLOCK),
    ],
  });

  return tx;
}
