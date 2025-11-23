// SuiGuard Messaging & Forum TypeScript Types
// These types match the Move structs in the smart contract

// ============================================================================
// MESSAGING TYPES
// ============================================================================

export interface ConversationRegistry {
  id: string;
  user_conversations: Map<string, Set<string>>; // User address -> Conversation IDs
  total_conversations: number;
  total_messages: number;
}

export interface Conversation {
  id: string;
  conversation_type: number; // 0 = Direct, 1 = Group
  participants: string[]; // Array of SuiAddresses
  created_by: string; // SuiAddress
  created_at: number; // Unix timestamp (ms)
  last_message_at: number;
  message_count: number;
  title?: string; // For group chats
  is_active: boolean;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: string; // SuiAddress
  walrus_blob_id: string | number[]; // Walrus blob ID for content (vector<u8> from chain = number[])
  seal_policy_id?: string; // Optional Seal encryption policy
  sent_at: number; // Unix timestamp (ms)
  status: number; // 0 = Sent, 1 = Read, 2 = Deleted
  read_by: string[]; // Array of SuiAddresses
}

// Message content structure (stored on Walrus)
export interface MessageContent {
  text: string;
  attachments?: {
    type: 'image' | 'file' | 'link';
    url: string;
    name?: string;
  }[];
}

// ============================================================================
// FORUM TYPES
// ============================================================================

export interface ForumRegistry {
  id: string;
  category_forums: Map<number, string>; // Category -> Forum ID
  total_forums: number;
  total_posts: number;
  total_replies: number;
}

export interface Forum {
  id: string;
  category: number;
  name: string;
  description: string;
  created_at: number;
  moderators: string[]; // Array of SuiAddresses
  min_reputation_to_post: number;
  post_count: number;
  last_post_at?: number;
}

export interface Post {
  id: string;
  forum_id: string;
  author: string; // SuiAddress
  title: string;
  walrus_blob_id: string | number[]; // Content on Walrus (vector<u8> from chain = number[])
  created_at: number;
  updated_at: number;
  status: number; // 0 = Active, 1 = Locked, 2 = Deleted, 3 = Pinned
  reply_count: number;
  upvotes: number;
  tags: string[];
  last_reply_at?: number;
}

export interface Reply {
  id: string;
  post_id: string;
  author: string; // SuiAddress
  walrus_blob_id: string | number[]; // Content on Walrus (vector<u8> from chain = number[])
  created_at: number;
  updated_at: number;
  upvotes: number;
  parent_reply_id?: string; // For nested replies
}

export interface VoteRecord {
  id: string;
  user_upvotes: Map<string, Set<string>>; // User -> Content IDs upvoted
}

// Post content structure (stored on Walrus)
export interface PostContent {
  body: string;
  images?: string[];
  code_snippets?: {
    language: string;
    code: string;
  }[];
}

// Reply content structure (stored on Walrus)
export interface ReplyContent {
  body: string;
  quoted_text?: string;
}

// ============================================================================
// EVENT TYPES
// ============================================================================

// Messaging Events
export interface ConversationCreatedEvent {
  conversation_id: string;
  conversation_type: number;
  created_by: string;
  participant_count: number;
  created_at: number;
}

export interface MessageSentEvent {
  message_id: string;
  conversation_id: string;
  sender: string;
  sent_at: number;
}

export interface MessageReadEvent {
  message_id: string;
  conversation_id: string;
  reader: string;
}

export interface ParticipantAddedEvent {
  conversation_id: string;
  participant: string;
  added_at: number;
}

export interface ParticipantLeftEvent {
  conversation_id: string;
  participant: string;
  left_at: number;
}

export interface ConversationDeactivatedEvent {
  conversation_id: string;
  deactivated_at: number;
}

// Forum Events
export interface ForumCreatedEvent {
  forum_id: string;
  category: number;
  created_at: number;
}

export interface PostCreatedEvent {
  post_id: string;
  forum_id: string;
  author: string;
  created_at: number;
}

export interface ReplyPostedEvent {
  reply_id: string;
  post_id: string;
  author: string;
  parent_reply_id?: string;
  created_at: number;
}

export interface UpvotedEvent {
  content_id: string;
  voter: string;
  is_post: boolean; // true = post, false = reply
}

export interface UpvoteRemovedEvent {
  content_id: string;
  voter: string;
  is_post: boolean;
}

export interface PostLockedEvent {
  post_id: string;
  moderator: string;
  timestamp: number;
}

export interface PostDeletedEvent {
  post_id: string;
  moderator: string;
  timestamp: number;
}

export interface PostPinnedEvent {
  post_id: string;
  moderator: string;
  timestamp: number;
}

export interface ModeratorAddedEvent {
  forum_id: string;
  moderator: string;
  added_by: string;
  timestamp: number;
}

export interface ModeratorRemovedEvent {
  forum_id: string;
  moderator: string;
  removed_by: string;
  timestamp: number;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

// For creating new conversations
export interface CreateConversationInput {
  type: 'direct' | 'group';
  participants: string[];
  title?: string;
}

// For sending messages
export interface SendMessageInput {
  conversationId: string;
  content: MessageContent;
  sealPolicyId?: string;
}

// For creating forum posts
export interface CreatePostInput {
  forumId: string;
  title: string;
  content: PostContent;
  tags: string[];
}

// For replying to posts
export interface CreateReplyInput {
  postId: string;
  content: ReplyContent;
  parentReplyId?: string;
}

// Parsed conversation with additional UI fields
export interface ParsedConversation extends Conversation {
  unread_count?: number;
  last_message_preview?: string;
  other_participant?: {
    address: string;
    name?: string;
  }; // For direct messages
}

// Parsed post with additional UI fields
export interface ParsedPost extends Post {
  author_name?: string;
  author_reputation?: number;
  is_upvoted_by_user?: boolean;
  content_preview?: string;
}

// Parsed reply with additional UI fields
export interface ParsedReply extends Reply {
  author_name?: string;
  author_reputation?: number;
  is_upvoted_by_user?: boolean;
  nested_replies?: ParsedReply[];
}
