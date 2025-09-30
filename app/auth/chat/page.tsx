'use client'
import React from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/app/context/SocketProvider';
import { Message } from '@/app/lib/model/Message';
const mockChats = [
    { id: 'chat-1', name: 'กวินนา', lastMessage: 'สวัสดี! สบายดีไหม?', timestamp: '10:45 AM', avatarColor: 'bg-blue-500' },
    { id: 'chat-2', name: 'ธนพล', lastMessage: 'ไว้เจอกันพรุ่งนี้นะ', timestamp: 'เมื่อวาน', avatarColor: 'bg-green-500' },
    { id: 'chat-3', name: 'ปรีชา', lastMessage: 'ไฟล์งานอยู่ไหนครับ?', timestamp: '28/9/25', avatarColor: 'bg-purple-500' },
    { id: 'chat-4', name: 'ทีมออกแบบ', lastMessage: 'ขอฟีดแบค mockup หน่อยครับ', timestamp: '27/9/25', avatarColor: 'bg-yellow-500' },
    { id: 'chat-5', name: 'ณัฐริกา', lastMessage: 'โอเค ขอบคุณมากค่ะ', timestamp: '27/9/25', avatarColor: 'bg-pink-500' },
    { id: 'chat-6', name: 'สมชาย', lastMessage: 'ประชุมตอนบ่ายสองนะ', timestamp: '26/9/25', avatarColor: 'bg-indigo-500' },
];


export default function ChatList() {
    const router = useRouter();
    const {sendJoin, isConnected , messages} = useSocket() as {
        sendJoin: (cid: string)=>void,
        isConnected:boolean,
        messages: Record<string, Message[]>
    }
    if (!isConnected) {
        return <div>Connecting...</div>; 
    }
    const handleChatClick = (chatId: string) => {
        // sendJoin(chatId)
        router.push(`/auth/chat/${chatId}`);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4 font-sans">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden">
                {/* Header */}
                <header className="px-6 py-4 border-b border-gray-200 bg-white">
                    <h1 className="text-2xl font-bold text-gray-800">แชททั้งหมด</h1>
                </header>

                {/* Chat List */}
                <div className="divide-y divide-gray-200">
                    {mockChats.map((chat) => (
                        <div
                            key={chat.id}
                            className="flex items-center p-4 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                            onClick={() => handleChatClick(chat.id)}
                        >
                            <div className={`w-12 h-12 rounded-full ${chat.avatarColor} flex-shrink-0 flex items-center justify-center mr-4`}>
                                <span className="text-white text-xl font-bold">{chat.name.charAt(0)}</span>
                            </div>

                            <div className="flex-grow">
                                <p className="font-semibold text-gray-900">{chat.name}</p>
                                <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
                            </div>

                            {/* Timestamp */}
                            <div className="ml-4 text-xs text-gray-400 self-start mt-1">
                                {chat.timestamp}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
