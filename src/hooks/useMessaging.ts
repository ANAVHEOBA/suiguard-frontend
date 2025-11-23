// React Query hooks for SuiGuard Messaging

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import {
  buildCreateDirectConversationTransaction,
  buildCreateGroupConversationTransaction,
  buildSendMessageTransaction,
  buildMarkMessageAsReadTransaction,
  buildAddGroupParticipantTransaction,
  buildLeaveConversationTransaction,
  buildDeactivateConversationTransaction,
} from '@/lib/comms/messagingTransactions';
import {
  fetchUserConversations,
  fetchConversation,
  fetchConversationMessages,
  fetchMessageContent,
  fetchMessage,
  getUnreadCount,
} from '@/lib/comms/messagingQueries';
import { SendMessageInput, CreateConversationInput, MessageContent } from '@/lib/comms/types';

/**
 * Hook to fetch user's conversations
 */
export function useUserConversations() {
  const account = useCurrentAccount();

  return useQuery({
    queryKey: ['conversations', account?.address],
    queryFn: () => {
      if (!account?.address) throw new Error('Wallet not connected');
      return fetchUserConversations(account.address);
    },
    enabled: !!account?.address,
    staleTime: 30_000, // 30 seconds
    refetchInterval: 60_000, // Refetch every minute
  });
}

/**
 * Hook to fetch a single conversation
 */
export function useConversation(conversationId?: string) {
  return useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => {
      if (!conversationId) throw new Error('No conversation ID');
      return fetchConversation(conversationId);
    },
    enabled: !!conversationId,
    staleTime: 30_000,
  });
}

/**
 * Hook to fetch messages for a conversation
 */
export function useConversationMessages(conversationId?: string) {
  return useQuery({
    queryKey: ['conversationMessages', conversationId],
    queryFn: () => {
      if (!conversationId) throw new Error('No conversation ID');
      return fetchConversationMessages(conversationId);
    },
    enabled: !!conversationId,
    staleTime: 10_000, // 10 seconds
    refetchInterval: 30_000, // Refetch every 30 seconds for new messages
  });
}

/**
 * Hook to fetch message content from Walrus
 * Accepts blob ID as string, Uint8Array, or number array
 */
export function useMessageContent(walrusBlobId?: string | Uint8Array | number[]) {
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
    queryKey: ['messageContent', blobIdKey],
    queryFn: () => {
      if (!walrusBlobId) throw new Error('No Walrus blob ID');
      return fetchMessageContent(walrusBlobId);
    },
    enabled: !!walrusBlobId,
    staleTime: Infinity, // Content doesn't change
  });
}

/**
 * Hook to get unread count for a conversation
 */
export function useUnreadCount(conversationId?: string) {
  const account = useCurrentAccount();

  return useQuery({
    queryKey: ['unreadCount', conversationId, account?.address],
    queryFn: () => {
      if (!conversationId || !account?.address) throw new Error('Missing parameters');
      return getUnreadCount(conversationId, account.address);
    },
    enabled: !!conversationId && !!account?.address,
    staleTime: 10_000,
    refetchInterval: 30_000,
  });
}

/**
 * Hook to create a direct conversation
 */
export function useCreateDirectConversation() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();
  const account = useCurrentAccount();

  return useMutation({
    mutationFn: async (recipientAddress: string) => {
      if (!account?.address) throw new Error('Wallet not connected');

      const tx = await buildCreateDirectConversationTransaction(recipientAddress);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: () => {
      // Invalidate conversations query to refetch
      queryClient.invalidateQueries({ queryKey: ['conversations', account?.address] });
    },
  });
}

/**
 * Hook to create a group conversation
 */
export function useCreateGroupConversation() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();
  const account = useCurrentAccount();

  return useMutation({
    mutationFn: async (input: { participants: string[]; title: string }) => {
      if (!account?.address) throw new Error('Wallet not connected');

      const tx = await buildCreateGroupConversationTransaction(
        input.participants,
        input.title
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', account?.address] });
    },
  });
}

/**
 * Hook to send a message
 */
export function useSendMessage() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SendMessageInput) => {
      const tx = await buildSendMessageTransaction(
        input.conversationId,
        input.content,
        input.sealPolicyId
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate messages query for this conversation
      queryClient.invalidateQueries({
        queryKey: ['conversationMessages', variables.conversationId],
      });
      queryClient.invalidateQueries({
        queryKey: ['conversation', variables.conversationId],
      });
    },
  });
}

/**
 * Hook to mark a message as read
 */
export function useMarkMessageAsRead() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageId: string) => {
      const tx = await buildMarkMessageAsReadTransaction(messageId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['conversationMessages'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
  });
}

/**
 * Hook to add a participant to a group conversation
 */
export function useAddGroupParticipant() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { conversationId: string; participantAddress: string }) => {
      const tx = await buildAddGroupParticipantTransaction(
        input.conversationId,
        input.participantAddress
      );

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['conversation', variables.conversationId],
      });
    },
  });
}

/**
 * Hook to leave a conversation
 */
export function useLeaveConversation() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();
  const account = useCurrentAccount();

  return useMutation({
    mutationFn: async (conversationId: string) => {
      const tx = await buildLeaveConversationTransaction(conversationId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', account?.address] });
    },
  });
}

/**
 * Hook to deactivate a conversation (creator only)
 */
export function useDeactivateConversation() {
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversationId: string) => {
      const tx = await buildDeactivateConversationTransaction(conversationId);

      const result = await signAndExecute({
        transaction: tx,
      });

      return result;
    },
    onSuccess: (_, conversationId) => {
      queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
    },
  });
}
