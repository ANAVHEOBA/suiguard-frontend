'use client';

import { useState } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { useUserConversations, useCreateDirectConversation, useCreateGroupConversation } from '@/hooks/useMessaging';
import { CONVERSATION_TYPE } from '@/lib/constants';
import Link from 'next/link';

export default function MessagesInboxPage() {
  const account = useCurrentAccount();
  const { data: conversations, isLoading } = useUserConversations();
  const { mutateAsync: createDirectConversation, isPending: isCreatingDirect } = useCreateDirectConversation();
  const { mutateAsync: createGroupConversation, isPending: isCreatingGroup } = useCreateGroupConversation();

  const [showNewConversation, setShowNewConversation] = useState(false);
  const [conversationType, setConversationType] = useState<'direct' | 'group'>('direct');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [groupTitle, setGroupTitle] = useState('');
  const [groupParticipants, setGroupParticipants] = useState('');

  if (!account) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center pt-16">
        <div className="text-center max-w-md px-4">
          <div className="text-5xl sm:text-6xl mb-4">💬</div>
          <h1 className="text-xl sm:text-2xl font-bold mb-4">Messages</h1>
          <p className="text-sm sm:text-base text-zinc-400 mb-6">
            Connect your wallet to view and send messages
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-[#00ff88] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateConversation = async () => {
    try {
      if (conversationType === 'direct') {
        if (!recipientAddress.trim()) {
          alert('Please enter a recipient address');
          return;
        }

        await createDirectConversation(recipientAddress);
        setRecipientAddress('');
        setShowNewConversation(false);
        alert('Conversation created!');
      } else {
        if (!groupTitle.trim() || !groupParticipants.trim()) {
          alert('Please enter group title and participants');
          return;
        }

        const participants = groupParticipants
          .split(',')
          .map((p) => p.trim())
          .filter((p) => p.length > 0);

        await createGroupConversation({ participants, title: groupTitle });
        setGroupTitle('');
        setGroupParticipants('');
        setShowNewConversation(false);
        alert('Group conversation created!');
      }
    } catch (error: any) {
      console.error('Error creating conversation:', error);
      alert('Failed to create conversation: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">Messages</h1>
            <p className="text-sm sm:text-base text-zinc-400">
              Direct and group conversations
            </p>
          </div>

          <button
            onClick={() => setShowNewConversation(!showNewConversation)}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black text-sm sm:text-base font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            + New Conversation
          </button>
        </div>

        {/* New Conversation Form */}
        {showNewConversation && (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-8">
            <h2 className="text-2xl font-bold mb-6">New Conversation</h2>

            {/* Type Selection */}
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setConversationType('direct')}
                className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                  conversationType === 'direct'
                    ? 'bg-[#00ff88] text-black'
                    : 'bg-zinc-800 text-white hover:bg-zinc-700'
                }`}
              >
                Direct Message
              </button>
              <button
                onClick={() => setConversationType('group')}
                className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                  conversationType === 'group'
                    ? 'bg-[#00ff88] text-black'
                    : 'bg-zinc-800 text-white hover:bg-zinc-700'
                }`}
              >
                Group Chat
              </button>
            </div>

            {/* Direct Message Form */}
            {conversationType === 'direct' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Recipient Address *
                  </label>
                  <input
                    type="text"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50 font-mono"
                    placeholder="0x..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleCreateConversation}
                    disabled={isCreatingDirect}
                    className="px-6 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isCreatingDirect ? 'Creating...' : 'Create Conversation'}
                  </button>
                  <button
                    onClick={() => setShowNewConversation(false)}
                    className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Group Chat Form */}
            {conversationType === 'group' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Group Title *
                  </label>
                  <input
                    type="text"
                    value={groupTitle}
                    onChange={(e) => setGroupTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
                    placeholder="e.g., Smart Contract Audit Team"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Participant Addresses (comma-separated) *
                  </label>
                  <textarea
                    value={groupParticipants}
                    onChange={(e) => setGroupParticipants(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50 font-mono text-sm"
                    placeholder="0x..., 0x..., 0x..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleCreateConversation}
                    disabled={isCreatingGroup}
                    className="px-6 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isCreatingGroup ? 'Creating...' : 'Create Group'}
                  </button>
                  <button
                    onClick={() => setShowNewConversation(false)}
                    className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Conversations List */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00ff88]"></div>
              <p className="mt-4 text-zinc-400">Loading conversations...</p>
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-white mb-2">No conversations yet</h3>
              <p className="text-zinc-400">Start a new conversation to get started</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {conversations.map((conversation) => (
                <ConversationCard key={conversation.id} conversation={conversation} userAddress={account.address} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Conversation Card Component
function ConversationCard({ conversation, userAddress }: { conversation: any; userAddress: string }) {
  const isDirect = conversation.conversation_type === CONVERSATION_TYPE.DIRECT;

  // Safely get participants as an array
  const participants = Array.isArray(conversation.participants)
    ? conversation.participants
    : [];

  const otherParticipant = isDirect
    ? participants.find((p: string) => p !== userAddress)
    : null;

  const displayName = isDirect
    ? otherParticipant
      ? `${otherParticipant.slice(0, 8)}...${otherParticipant.slice(-6)}`
      : 'Unknown User'
    : conversation.title || 'Group Chat';

  const lastMessageTime = conversation.last_message_at
    ? new Date(conversation.last_message_at).toLocaleString()
    : 'No messages yet';

  return (
    <Link
      href={`/messages/${conversation.id}`}
      className="block p-6 hover:bg-zinc-800/30 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00ff88] to-[#00cc6a] flex items-center justify-center text-black font-bold text-lg">
            {isDirect ? '👤' : '👥'}
          </div>

          {/* Info */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">{displayName}</h3>
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <span>{isDirect ? 'Direct Message' : `${participants.length} participants`}</span>
              <span>•</span>
              <span>{conversation.message_count || 0} messages</span>
            </div>
            {conversation.last_message_at > 0 && (
              <p className="text-xs text-zinc-600 mt-1">{lastMessageTime}</p>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="flex flex-col items-end gap-2">
          {conversation.is_active ? (
            <span className="text-xs bg-[#00ff88]/10 text-[#00ff88] px-2 py-1 rounded">Active</span>
          ) : (
            <span className="text-xs bg-zinc-700 text-zinc-400 px-2 py-1 rounded">Inactive</span>
          )}
        </div>
      </div>
    </Link>
  );
}
