'use client'
import React from 'react';
import { ChatListItem } from '@/app/lib/supabase/queries';

const BLACK_AVATAR_COLORS = [
    'bg-gray-700', 'bg-gray-800', 'bg-gray-900',
    'bg-slate-700', 'bg-slate-800', 'bg-slate-900',
    'bg-zinc-700', 'bg-zinc-800', 'bg-zinc-900'
];

function getAvatarColor(userId: string): string {
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return BLACK_AVATAR_COLORS[hash % BLACK_AVATAR_COLORS.length];
}

interface ChatSidebarProps {
    chats: ChatListItem[];
    selectedChatId?: string;
    onChatSelect: (chatId: string) => void;
    onSignOut: () => void;
    onCreateGroup: () => void;
    onNewChat: () => void;
    totalUnread: number;
}

export default function ChatSidebar({
    chats,
    selectedChatId,
    onChatSelect,
    onSignOut,
    onCreateGroup,
    onNewChat,
    totalUnread
}: ChatSidebarProps) {
    const getChatName = (chat: ChatListItem) => {
        if (chat.is_group) {
            return chat.chat_name || 'Group Chat';
        }
        return chat.other_user?.username || chat.other_user?.email?.split('@')[0] || 'Unknown';
    };

    const getLastMessagePreview = (chat: ChatListItem) => {
        if (!chat.last_message_content) return 'No messages yet';
        const preview = chat.last_message_content;
        if (preview.length > 40) return preview.substring(0, 40) + '...';
        return preview;
    };

    const getChatAvatarId = (chat: ChatListItem) => {
        return chat.is_group ? chat.id : (chat.other_user?.id || chat.id);
    };

    return (
        <div className="w-full bg-white border-r border-gray-200 flex flex-col h-screen">
            {/* Sidebar Header */}
            <header className="px-4 py-3 border-b border-gray-200 flex justify-between items-center bg-white">
                <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-gray-900">Chats</h1>
                    {totalUnread > 0 && (
                        <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                            {totalUnread}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={onNewChat}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        title="New Chat"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                    <button
                        onClick={onCreateGroup}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        title="New Group"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </button>
                    <button
                        onClick={onSignOut}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        title="Sign Out"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* Contact List */}
            <div className="overflow-y-auto flex-1">
                {chats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <p className="text-gray-500 text-sm font-medium">No chats yet</p>
                        <p className="text-gray-400 text-xs mt-1">Start a new conversation!</p>
                    </div>
                ) : (
                    chats.map((chat) => (
                        <div
                            key={chat.id}
                            className={`flex items-center px-3 py-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                                selectedChatId === chat.id ? 'bg-gray-100' : ''
                            }`}
                            onClick={() => onChatSelect(chat.id)}
                        >
                            <div className="relative mr-3 flex-shrink-0">
                                <div className={`w-14 h-14 rounded-full ${getAvatarColor(getChatAvatarId(chat))} flex items-center justify-center`}>
                                    <span className="text-white text-lg font-semibold">
                                        {getChatName(chat).charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-baseline justify-between mb-1">
                                    <h2 className="text-[15px] font-semibold text-gray-900 truncate">
                                        {getChatName(chat)}
                                    </h2>
                                    {chat.unread_count > 0 && (
                                        <span className="ml-2 min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                                            {chat.unread_count > 99 ? '99+' : chat.unread_count}
                                        </span>
                                    )}
                                </div>
                                <p className={`text-[13px] truncate ${chat.unread_count > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                                    {getLastMessagePreview(chat)}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
