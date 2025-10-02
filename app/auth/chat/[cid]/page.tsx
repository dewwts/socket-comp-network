"use client"

import { useSocket } from "@/app/context/SocketProvider"
import { useParams } from "next/navigation";
import React, { useState, useEffect, useRef } from 'react';
import { createClient } from "@/app/lib/supabase/client";
import { useAuth } from "@/app/context/AuthProvider";
import { getChatMessages, sendMessage, markChatAsRead, subscribeToChatMessages, Message as DBMessage } from "@/app/lib/supabase/queries";
import ChatBubble from "@/app/components/ChatBubble";
import ChatLayoutWithSidebar from "../layout-with-sidebar";

const BLACK_AVATAR_COLORS = [
    'bg-gray-700', 'bg-gray-800', 'bg-gray-900',
    'bg-slate-700', 'bg-slate-800', 'bg-slate-900',
    'bg-zinc-700', 'bg-zinc-800', 'bg-zinc-900'
];

function getAvatarColor(userId: string): string {
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return BLACK_AVATAR_COLORS[hash % BLACK_AVATAR_COLORS.length];
}

interface ChatInfo {
    name: string;
    isGroup: boolean;
    participants: { id: string; username: string }[];
}

function ChatContent() {
    const params = useParams();
    const { isConnected, sendJoin } = useSocket();
    const { user } = useAuth();
    const [inputValue, setInputValue] = useState("");
    const [messages, setMessages] = useState<DBMessage[]>([]);
    const [chatInfo, setChatInfo] = useState<ChatInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const cid = Array.isArray(params.cid) ? params.cid[0] : params.cid;

    useEffect(() => {
        if (!cid || typeof cid !== 'string' || !user) return;

        const loadChatData = async () => {
            setLoading(true);

            // Join socket room
            if (isConnected) {
                sendJoin(cid);
            }

            // Fetch chat info
            const supabase = createClient();
            const { data: chatData } = await supabase
                .from('chats')
                .select(`
                    *,
                    participants:chat_participants(
                        user:users(id, username, email)
                    )
                `)
                .eq('id', cid)
                .single();

            if (chatData) {
                interface ParticipantData {
                    user: {
                        id: string;
                        username?: string;
                        email: string;
                    }
                }

                const otherParticipants = chatData.participants
                    .map((p: ParticipantData) => p.user)
                    .filter((u: ParticipantData['user']) => u.id !== user.id);

                setChatInfo({
                    name: chatData.is_group
                        ? chatData.chat_name || 'Group Chat'
                        : otherParticipants[0]?.username || otherParticipants[0]?.email || 'Unknown',
                    isGroup: chatData.is_group,
                    participants: chatData.participants.map((p: ParticipantData) => ({
                        id: p.user.id,
                        username: p.user.username || p.user.email
                    }))
                });
            }

            // Fetch messages
            const msgs = await getChatMessages(cid);
            setMessages(msgs);

            // Mark chat as read
            await markChatAsRead(cid);

            setLoading(false);
        };

        loadChatData();

        // Subscribe to new messages
        const channel = subscribeToChatMessages(cid, (payload) => {
            console.log('New message:', payload);
            if (payload.new) {
                setMessages(prev => [...prev, payload.new as DBMessage]);
                markChatAsRead(cid);
            }
        });

        return () => {
            channel.unsubscribe();
        };
    }, [cid, user, isConnected, sendJoin]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (typeof cid !== 'string' || !cid) {
        return <div className="p-4 text-center">Invalid or Missing Chat ID</div>;
    }

    if (!user || loading || !chatInfo) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading chat...</p>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim() && user) {
            // Send to database
            const newMsg = await sendMessage(cid, inputValue.trim());

            // Also send via socket for real-time delivery
            if (newMsg) {
                setMessages(prev => [...prev, newMsg]);
            }

            setInputValue("");
        }
    };

    const getSenderName = (senderId: string) => {
        if (senderId === user.id) return 'You';
        const participant = chatInfo.participants.find(p => p.id === senderId);
        return participant?.username || 'Unknown';
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Chat Header */}
            <header className="bg-white p-4 border-b border-gray-300">
                <h1 className="text-xl font-semibold text-gray-900">{chatInfo.name}</h1>
                {chatInfo.isGroup && (
                    <p className="text-sm text-gray-500">{chatInfo.participants.length} members</p>
                )}
            </header>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full">
                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-sm text-gray-500 font-medium">No messages yet</p>
                        <p className="text-xs text-gray-400 mt-1">Send a message to start the conversation</p>
                    </div>
                )}

                {messages.map((msg, index) => {
                    const isMyMessage = msg.sender_id === user.id;
                    const showAvatar = !isMyMessage && (!messages[index - 1] || messages[index - 1].sender_id !== msg.sender_id);

                    return (
                        <ChatBubble
                            key={msg.id}
                            content={msg.content}
                            senderName={getSenderName(msg.sender_id)}
                            timestamp={msg.created_at}
                            isMyMessage={isMyMessage}
                            avatarColor={getAvatarColor(msg.sender_id)}
                            showAvatar={showAvatar}
                        />
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <footer className="bg-white border-t border-gray-300 p-4">
                <form onSubmit={handleSubmit} className="flex items-center">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 p-2 rounded-md border border-gray-400 focus:outline-none focus:border-gray-800"
                        autoComplete="off"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim()}
                        className="bg-gray-800 text-white px-4 py-2 rounded-md ml-2 hover:bg-gray-900 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        Send
                    </button>
                </form>
            </footer>
        </div>
    );
}

export default function Chat() {
    return (
        <ChatLayoutWithSidebar>
            <ChatContent />
        </ChatLayoutWithSidebar>
    );
}
