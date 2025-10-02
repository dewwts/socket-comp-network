'use client'
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthProvider';
import { getAllUsersWithPresence, getOrCreateDirectChat, UserWithPresence } from '@/app/lib/supabase/queries';
import ChatLayoutWithSidebar from '../layout-with-sidebar';

const BLACK_AVATAR_COLORS = [
    'bg-gray-700', 'bg-gray-800', 'bg-gray-900',
    'bg-slate-700', 'bg-slate-800', 'bg-slate-900',
    'bg-zinc-700', 'bg-zinc-800', 'bg-zinc-900'
];

function getAvatarColor(userId: string): string {
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return BLACK_AVATAR_COLORS[hash % BLACK_AVATAR_COLORS.length];
}

function NewChatContent() {
    const router = useRouter();
    const { user } = useAuth();
    const [users, setUsers] = useState<UserWithPresence[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!user) return;

        const loadUsers = async () => {
            setLoading(true);
            const data = await getAllUsersWithPresence();
            const filteredUsers = data.filter(u => u.id !== user?.id);
            setUsers(filteredUsers);
            setLoading(false);
        };

        loadUsers();
    }, [user]);

    const handleUserClick = async (otherUserId: string) => {
        const chatId = await getOrCreateDirectChat(otherUserId);
        if (chatId) {
            router.push(`/auth/chat/${chatId}`);
        }
    };

    const filteredUsers = users.filter(u => {
        const username = u.username || u.email;
        return username.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const onlineUsers = filteredUsers.filter(u => u.presence?.status === 'online');
    const offlineUsers = filteredUsers.filter(u => u.presence?.status !== 'online');

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-white">
            {/* Header */}
            <header className="bg-white p-4 border-b border-gray-300">
                <h1 className="text-xl font-semibold text-gray-900">New Chat</h1>
                <p className="text-sm text-gray-500">Select a user to start chatting</p>
            </header>

            {/* Search Bar */}
            <div className="px-4 py-3 border-b border-gray-100 bg-white">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-800 focus:bg-white transition-all"
                    />
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {/* User List */}
            <div className="flex-1 overflow-y-auto bg-white">
                {/* Online Users */}
                {onlineUsers.length > 0 && (
                    <div>
                        <div className="px-4 py-2 bg-gray-50 sticky top-0">
                            <h2 className="text-xs font-semibold text-gray-500 uppercase">
                                Online ({onlineUsers.length})
                            </h2>
                        </div>
                        {onlineUsers.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50"
                                onClick={() => handleUserClick(user.id)}
                            >
                                <div className="relative">
                                    <div className={`w-12 h-12 rounded-full ${getAvatarColor(user.id)} flex items-center justify-center`}>
                                        <span className="text-white text-base font-semibold">
                                            {(user.username || user.email).charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                                </div>

                                <div className="flex-grow ml-3 min-w-0">
                                    <p className="font-semibold text-gray-900 text-sm truncate">
                                        {user.username || user.email.split('@')[0]}
                                    </p>
                                    <p className="text-xs text-green-600">Active now</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Offline Users */}
                {offlineUsers.length > 0 && (
                    <div>
                        <div className="px-4 py-2 bg-gray-50 sticky top-0">
                            <h2 className="text-xs font-semibold text-gray-500 uppercase">
                                Offline ({offlineUsers.length})
                            </h2>
                        </div>
                        {offlineUsers.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50"
                                onClick={() => handleUserClick(user.id)}
                            >
                                <div className="relative">
                                    <div className={`w-12 h-12 rounded-full ${getAvatarColor(user.id)} flex items-center justify-center opacity-60`}>
                                        <span className="text-white text-base font-semibold">
                                            {(user.username || user.email).charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-gray-400 border-2 border-white rounded-full"></div>
                                </div>

                                <div className="flex-grow ml-3 min-w-0">
                                    <p className="font-semibold text-gray-900 text-sm truncate">
                                        {user.username || user.email.split('@')[0]}
                                    </p>
                                    <p className="text-xs text-gray-500">Offline</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {filteredUsers.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 px-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <p className="text-gray-500 text-sm font-medium">No users found</p>
                        <p className="text-gray-400 text-xs mt-1">Try a different search term</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function NewChat() {
    return (
        <ChatLayoutWithSidebar>
            <NewChatContent />
        </ChatLayoutWithSidebar>
    );
}
