'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCurrentAccount } from '@mysten/dapp-kit';
import {
  useConversation,
  useConversationMessages,
  useMessageContent,
  useSendMessage,
} from '@/hooks/useMessaging';
import { CONVERSATION_TYPE } from '@/lib/constants';
import Link from 'next/link';
import { MessageContent } from '@/lib/comms/types';

export default function ConversationPage() {
  const params = useParams();
  const router = useRouter();
  const account = useCurrentAccount();
  const conversationId = params.id as string;

  const { data: conversation } = useConversation(conversationId);
  const { data: messages, refetch: refetchMessages } = useConversationMessages(conversationId);
  const { mutateAsync: sendMessage, isPending: isSending } = useSendMessage();

  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-refetch messages every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetchMessages();
    }, 15000);

    return () => clearInterval(interval);
  }, [refetchMessages]);

  if (!account) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please connect your wallet</h1>
          <Link href="/messages" className="text-[#00ff88] hover:underline">
            ← Back to messages
          </Link>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00ff88]"></div>
          <p className="mt-4 text-zinc-400">Loading conversation...</p>
        </div>
      </div>
    );
  }

  // Safely get participants as an array
  const participants = Array.isArray(conversation.participants)
    ? conversation.participants
    : [];

  // Check if user is a participant
  if (!participants.includes(account.address)) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-zinc-400 mb-6">You are not a participant in this conversation</p>
          <Link href="/messages" className="text-[#00ff88] hover:underline">
            ← Back to messages
          </Link>
        </div>
      </div>
    );
  }

  const isDirect = conversation.conversation_type === CONVERSATION_TYPE.DIRECT;
  const otherParticipant = isDirect
    ? participants.find((p) => p !== account.address)
    : null;

  const displayName = isDirect
    ? otherParticipant
      ? `${otherParticipant.slice(0, 8)}...${otherParticipant.slice(-6)}`
      : 'Unknown User'
    : conversation.title || 'Group Chat';

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!messageText.trim()) {
      return;
    }

    try {
      const content: MessageContent = {
        text: messageText,
      };

      await sendMessage({
        conversationId,
        content,
      });

      setMessageText('');
    } catch (error: any) {
      console.error('Error sending message:', error);
      alert('Failed to send message: ' + error.message);
    }
  };

  return (
    <div className="h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <div className="bg-zinc-900/50 border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/messages"
              className="text-zinc-400 hover:text-[#00ff88] transition-colors"
            >
              ← Back
            </Link>

            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00ff88] to-[#00cc6a] flex items-center justify-center text-black font-bold">
              {isDirect ? '👤' : '👥'}
            </div>

            <div>
              <h1 className="text-xl font-bold">{displayName}</h1>
              <p className="text-sm text-zinc-500">
                {isDirect ? 'Direct Message' : `${participants.length} participants`}
              </p>
            </div>
          </div>

          {!conversation.is_active && (
            <span className="text-sm bg-zinc-700 text-zinc-400 px-3 py-1 rounded">
              Inactive
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {!messages || messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-lg font-semibold text-white mb-2">No messages yet</h3>
              <p className="text-zinc-400">Start the conversation!</p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={message.sender === account.address}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      {conversation.is_active ? (
        <div className="bg-zinc-900/50 border-t border-zinc-800 px-6 py-4">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
            <div className="flex gap-4">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-3 bg-black/50 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#00ff88]/50"
                disabled={isSending}
              />
              <button
                type="submit"
                disabled={isSending || !messageText.trim()}
                className="px-8 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? 'Sending...' : 'Send'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-zinc-900/50 border-t border-zinc-800 px-6 py-4 text-center">
          <p className="text-zinc-500">This conversation is inactive. No new messages can be sent.</p>
        </div>
      )}
    </div>
  );
}

// Message Bubble Component
function MessageBubble({ message, isOwn }: { message: any; isOwn: boolean }) {
  const { data: rawContent, isLoading, error } = useMessageContent(message.walrus_blob_id);

  // Parse content if it's a string (fix for double-stringified JSON)
  let content: MessageContent | null = null;
  if (rawContent) {
    if (typeof rawContent === 'string') {
      try {
        content = JSON.parse(rawContent);
        console.log('✅ Parsed string content:', content);
      } catch (e) {
        console.error('❌ Failed to parse content string:', e);
      }
    } else {
      content = rawContent as MessageContent;
    }
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xl ${isOwn ? 'order-2' : 'order-1'}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isOwn
              ? 'bg-[#00ff88] text-black'
              : 'bg-zinc-800 text-white'
          }`}
        >
          {error ? (
            <p className="text-sm opacity-70 text-red-400">Error loading message</p>
          ) : content && content.text ? (
            <p className="whitespace-pre-wrap break-words">{content.text}</p>
          ) : (
            <p className="text-sm opacity-70">{isLoading ? 'Loading...' : 'No content'}</p>
          )}
        </div>
        <div className={`flex items-center gap-2 mt-1 text-xs text-zinc-500 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          <span className="font-mono">
            {message.sender.slice(0, 6)}...{message.sender.slice(-4)}
          </span>
          <span>•</span>
          <span>{new Date(message.sent_at).toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
}
