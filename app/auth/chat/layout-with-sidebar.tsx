'use client'
import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/app/context/AuthProvider';
import { getUserChatsWithUnread, getTotalUnreadCount, updateUserPresence, ChatListItem, subscribeToPresenceChanges } from '@/app/lib/supabase/queries';
import { createClient } from '@/app/lib/supabase/client';
import ChatSidebar from '@/app/components/ChatSidebar';

interface ChatLayoutProps {
    children: React.ReactNode;
}

export default function ChatLayoutWithSidebar({ children }: ChatLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { user } = useAuth();
    const [chats, setChats] = useState<ChatListItem[]>([]);
    const [totalUnread, setTotalUnread] = useState(0);
    const [loading, setLoading] = useState(true);
    const [showUnreadNotification, setShowUnreadNotification] = useState(false);

    // Extract chatId from pathname if we're in a chat
    const chatIdMatch = pathname?.match(/\/auth\/chat\/([^\/]+)/);
    const selectedChatId = chatIdMatch ? chatIdMatch[1] : undefined;

    useEffect(() => {
        if (!user) return;

        // Set user as online
        updateUserPresence(user.id, 'online');

        // Load data
        loadData();

        // Subscribe to presence changes
        const channel = subscribeToPresenceChanges(() => {
            loadData();
        });

        // Set user as offline on unmount
        return () => {
            updateUserPresence(user.id, 'offline');
            channel.unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const loadData = async () => {
        setLoading(true);

        // Load chats with unread counts
        const chatsData = await getUserChatsWithUnread();
        setChats(chatsData);

        // Check unread count
        const unreadCount = await getTotalUnreadCount();
        setTotalUnread(unreadCount);

        if (unreadCount > 0 && chats.length === 0) {
            setShowUnreadNotification(true);
            setTimeout(() => setShowUnreadNotification(false), 5000);
        }

        setLoading(false);
    };

    const handleChatSelect = (chatId: string) => {
        router.push(`/auth/chat/${chatId}`);
    };

    const handleNewChat = () => {
        router.push('/auth/chat/new');
    };

    const handleCreateGroup = () => {
        router.push('/auth/chat/create-group');
    };

    const handleSignOut = async () => {
        if (user) {
            await updateUserPresence(user.id, 'offline');
        }
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push('/auth/sign-in');
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Unread Notification */}
            {showUnreadNotification && totalUnread > 0 && (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2 rounded-full shadow-lg">
                    <p className="text-sm font-semibold">
                        You have {totalUnread} unread message{totalUnread !== 1 ? 's' : ''}
                    </p>
                </div>
            )}

            {/* Sidebar - 1/4 width */}
            <div className="w-1/4 min-w-[300px]">
                <ChatSidebar
                    chats={chats}
                    selectedChatId={selectedChatId}
                    onChatSelect={handleChatSelect}
                    onSignOut={handleSignOut}
                    onCreateGroup={handleCreateGroup}
                    onNewChat={handleNewChat}
                    totalUnread={totalUnread}
                />
            </div>

            {/* Main Content - 3/4 width */}
            <div className="flex-1">
                {children}
            </div>
        </div>
    );
}
