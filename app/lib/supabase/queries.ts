import { createClient } from './client'

export interface User {
  id: string
  email: string
  username: string
  avatar_url?: string
}

export interface UserPresence {
  user_id: string
  status: 'online' | 'offline' | 'away'
  last_seen: string
  socket_id?: string
}

export interface UserWithPresence extends User {
  presence: UserPresence | null
}

export interface Chat {
  id: string
  chat_name?: string
  is_group: boolean
  avatar_url?: string
  created_by?: string
  created_at: string
  updated_at: string
  last_message_at?: string
}

export interface Message {
  id: number
  chat_id: string
  sender_id: string
  content: string
  message_type: 'text' | 'image' | 'file' | 'system'
  is_edited: boolean
  created_at: string
  updated_at: string
}

export interface ChatParticipant {
  id: number
  user_id: string
  chat_id: string
  is_admin: boolean
  joined_at: string
  last_read_at?: string
}

export interface ChatWithDetails extends Chat {
  participants: (ChatParticipant & { user: User })[]
  last_message?: Message
  unread_count?: number
}

export interface ChatListItem {
  id: string
  chat_name?: string
  is_group: boolean
  avatar_url?: string
  last_message_at?: string
  last_message_content?: string
  last_message_sender_id?: string
  unread_count: number
  other_user?: User
  participants: User[]
}

// Get all users with their online status
export async function getAllUsersWithPresence(): Promise<UserWithPresence[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('users')
    .select(`
      *,
      presence:user_presence(*)
    `)
    .order('username', { ascending: true })

  if (error) {
    console.error('Error fetching users with presence:', error)
    return []
  }

  return data as UserWithPresence[]
}

// Get online users only
export async function getOnlineUsers(): Promise<UserWithPresence[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('users')
    .select(`
      *,
      presence:user_presence!inner(*)
    `)
    .eq('presence.status', 'online')
    .order('username', { ascending: true })

  if (error) {
    console.error('Error fetching online users:', error)
    return []
  }

  return data as UserWithPresence[]
}

// Update user presence status
export async function updateUserPresence(
  userId: string,
  status: 'online' | 'offline' | 'away',
  socketId?: string
) {
  const supabase = createClient()

  // Use RPC function to bypass RLS
  const { error } = await supabase.rpc('update_user_presence', {
    p_user_id: userId,
    p_status: status,
    p_socket_id: socketId || null
  })

  if (error) {
    console.error('Error updating presence:', error)
  }
}

// Get or create direct chat between two users
export async function getOrCreateDirectChat(otherUserId: string): Promise<string | null> {
  const supabase = createClient()

  // Get current user
  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    console.error('Error getting current user:', userError)
    return null
  }

  console.log('Creating chat between:', user.id, 'and', otherUserId)

  try {
    // First, try to find existing chat
    const { data: existingChats, error: searchError } = await supabase
      .from('chats')
      .select(`
        id,
        is_group,
        chat_participants(user_id)
      `)
      .eq('is_group', false)

    if (searchError) {
      console.error('Error searching for existing chat:', searchError)
    }

    // Find a chat that has exactly these two users
    if (existingChats) {
      for (const chat of existingChats) {
        interface ChatParticipantRow {
          user_id: string
        }
        const participants = chat.chat_participants as ChatParticipantRow[]
        const participantIds = participants.map(p => p.user_id)

        if (participantIds.length === 2 &&
            participantIds.includes(user.id) &&
            participantIds.includes(otherUserId)) {
          console.log('Found existing chat:', chat.id)
          return chat.id
        }
      }
    }

    // If no existing chat found, create new one
    console.log('No existing chat found, creating new one')

    // Create chat
    const { data: newChat, error: createChatError } = await supabase
      .from('chats')
      .insert({
        is_group: false,
        created_by: user.id
      })
      .select()
      .single()

    if (createChatError || !newChat) {
      console.error('Error creating chat:', createChatError)
      return null
    }

    console.log('Created new chat:', newChat.id)

    // Add participants
    const { error: participantsError } = await supabase
      .from('chat_participants')
      .insert([
        { user_id: user.id, chat_id: newChat.id, is_admin: true },
        { user_id: otherUserId, chat_id: newChat.id, is_admin: true }
      ])

    if (participantsError) {
      console.error('Error adding participants:', participantsError)
      // Try to delete the chat if participants couldn't be added
      await supabase.from('chats').delete().eq('id', newChat.id)
      return null
    }

    console.log('Successfully added participants')
    return newChat.id

  } catch (err) {
    console.error('Unexpected error in getOrCreateDirectChat:', err)
    return null
  }
}

// Get all chats for current user with unread counts
export async function getUserChatsWithUnread(): Promise<ChatListItem[]> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  // Get chats where user is a participant
  const { data: chats, error: chatsError } = await supabase
    .from('chats')
    .select(`
      id,
      chat_name,
      is_group,
      avatar_url,
      last_message_at,
      chat_participants!inner(
        user_id,
        user:users(id, email, username, avatar_url)
      )
    `)
    .eq('chat_participants.user_id', user.id)

  if (chatsError || !chats) {
    console.error('Error fetching user chats:', chatsError)
    return []
  }

  // Get last message for each chat
  const chatIds = chats.map(c => c.id)
  const { data: messages } = await supabase
    .from('messages')
    .select('id, chat_id, content, sender_id, created_at')
    .in('chat_id', chatIds)
    .order('created_at', { ascending: false })

  // Get unread counts
  const { data: unreadData } = await supabase
    .from('unread_messages')
    .select('chat_id, unread_count')
    .eq('user_id', user.id)
    .in('chat_id', chatIds)

  // Get all participants for each chat
  interface ParticipantWithUser {
    chat_id: string
    user: User
  }

  const { data: allParticipants } = await supabase
    .from('chat_participants')
    .select(`
      chat_id,
      user:users(id, email, username, avatar_url)
    `)
    .in('chat_id', chatIds)

  // Build chat list items
  const chatListItems: ChatListItem[] = chats.map(chat => {
    const lastMessage = messages?.find(m => m.chat_id === chat.id)
    const unread = unreadData?.find(u => u.chat_id === chat.id)
    const participantData = (allParticipants as unknown as ParticipantWithUser[]) || []
    const participants = participantData.filter(p => p.chat_id === chat.id).map(p => p.user)
    const otherUser = participants.find(p => p.id !== user.id)

    return {
      id: chat.id,
      chat_name: chat.chat_name,
      is_group: chat.is_group,
      avatar_url: chat.avatar_url,
      last_message_at: lastMessage?.created_at || chat.last_message_at,
      last_message_content: lastMessage?.content,
      last_message_sender_id: lastMessage?.sender_id,
      unread_count: unread?.unread_count || 0,
      other_user: otherUser,
      participants: participants
    }
  })

  // Sort by last message time
  chatListItems.sort((a, b) => {
    const aTime = a.last_message_at ? new Date(a.last_message_at).getTime() : 0
    const bTime = b.last_message_at ? new Date(b.last_message_at).getTime() : 0
    return bTime - aTime
  })

  return chatListItems
}

// Get total unread message count for current user
export async function getTotalUnreadCount(): Promise<number> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return 0

  const { data, error } = await supabase
    .from('unread_messages')
    .select('unread_count')
    .eq('user_id', user.id)

  if (error) {
    console.error('Error fetching unread count:', error)
    return 0
  }

  return data?.reduce((sum, item) => sum + (item.unread_count || 0), 0) || 0
}

// Get all chats for current user
export async function getUserChats(): Promise<ChatWithDetails[]> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('chats')
    .select(`
      *,
      participants:chat_participants(
        *,
        user:users(*)
      )
    `)
    .order('last_message_at', { ascending: false, nullsFirst: false })

  if (error) {
    console.error('Error fetching user chats:', error)
    return []
  }

  // Filter chats where current user is a participant
  const userChats = (data as ChatWithDetails[]).filter(chat =>
    chat.participants.some(p => p.user_id === user.id)
  )

  return userChats
}

// Get messages for a chat
export async function getChatMessages(chatId: string, limit = 50): Promise<Message[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('Error fetching messages:', error)
    return []
  }

  return data as Message[]
}

// Send a message
export async function sendMessage(
  chatId: string,
  content: string,
  messageType: 'text' | 'image' | 'file' | 'system' = 'text'
): Promise<Message | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from('messages')
    .insert({
      chat_id: chatId,
      sender_id: user.id,
      content,
      message_type: messageType
    })
    .select()
    .single()

  if (error) {
    console.error('Error sending message:', error)
    return null
  }

  return data as Message
}

// Create a group chat
export async function createGroupChat(
  groupName: string,
  participantIds: string[]
): Promise<string | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .rpc('create_group_chat', {
      creator_id: user.id,
      group_name: groupName,
      participant_ids: participantIds
    })

  if (error) {
    console.error('Error creating group chat:', error)
    return null
  }

  return data
}

// Mark messages as read
export async function markChatAsRead(chatId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return

  // Update last_read_at for the participant
  await supabase
    .from('chat_participants')
    .update({ last_read_at: new Date().toISOString() })
    .eq('chat_id', chatId)
    .eq('user_id', user.id)

  // Reset unread count
  await supabase
    .from('unread_messages')
    .update({ unread_count: 0 })
    .eq('chat_id', chatId)
    .eq('user_id', user.id)
}

// Subscribe to presence changes
export function subscribeToPresenceChanges(callback: (payload: Record<string, unknown>) => void) {
  const supabase = createClient()

  return supabase
    .channel('user_presence_changes')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'user_presence' }, callback)
    .subscribe()
}

// Subscribe to new messages in a chat
export function subscribeToChatMessages(chatId: string, callback: (payload: Record<string, unknown>) => void) {
  const supabase = createClient()

  return supabase
    .channel(`chat_${chatId}_messages`)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .on('postgres_changes' as any, { event: 'INSERT', schema: 'public', table: 'messages', filter: `chat_id=eq.${chatId}` }, callback)
    .subscribe()
}
