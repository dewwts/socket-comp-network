"use client"

import { useSocket } from "@/app/context/SocketProvider"
import { useParams, useRouter } from "next/navigation";
import React, { useState, useEffect, useRef } from 'react';
import { Message } from "@/app/lib/model/Message";
// Interface สำหรับข้อมูลผู้ร่วมสนทนา
interface ParticipantInfo {
    name: string;
    avatarColor: string;
}

// Interface สำหรับโครงสร้าง Object ผู้ร่วมสนทนาทั้งหมด
interface ChatParticipants {
    [chatId: string]: ParticipantInfo;
}

// Interface สำหรับแต่ละข้อความในแชท

// Mock data (ควรมาจาก API หรือ State Management ในแอปจริง)
const chatParticipantsData: ChatParticipants = {
    'chat-1': { name: 'กวินนา', avatarColor: 'bg-blue-500' },
    'chat-2': { name: 'ธนพล', avatarColor: 'bg-green-500' },
};

// Mock data สำหรับ messages เพื่อให้เห็นภาพ (ในโค้ดจริงจะมาจาก useSocket)
const mockMessages: Message[] = [
    { sender: 'other', text: 'สวัสดีครับ' },
    { sender: 'me', text: 'สวัสดีค่ะ' },
    { sender: 'other', text: 'สบายดีไหมครับ?' },
];


export default function Chat() {
    const params = useParams();
    const router = useRouter();

    // ✅ FIX 1: ตรวจสอบและแปลง cid ให้เป็น string ก่อนใช้งาน
    const cid = Array.isArray(params.cid) ? params.cid[0] : params.cid;

    // ✅ FIX 2: กำหนด Type ให้ messages ที่มาจาก useSocket
    // หมายเหตุ: คุณอาจต้องไปแก้ที่ SocketProvider ให้คืนค่า messages เป็น Message[]
    const { isConnected, messages, sendMessage } = useSocket() as {
        isConnected: boolean;
        messages: Message[]; // บอกว่า messages คืออาร์เรย์ของ Message
        sendMessage: (payload: { chatID: string; message: string; }) => void;
    };
    
    const [inputValue, setInputValue] = useState("");
    
    // ✅ FIX 3: กำหนด Type ให้ useRef เป็น HTMLDivElement
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // useEffect จะทำงานเมื่อ messages เปลี่ยนแปลง
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // จัดการกรณีที่ไม่มี cid หรือหาข้อมูลไม่เจอ
    if (typeof cid !== 'string') {
        // สามารถแสดงหน้า Loading หรือ Redirect ไปหน้าหลัก
        return <div className="p-4">Invalid Chat ID</div>;
    }

    const chatInfo = chatParticipantsData[cid] || { name: 'Unknown User', avatarColor: 'bg-gray-500' };

    if (!isConnected) {
        // router.push('/auth/sign-in'); // การ redirect ใน render อาจทำให้เกิด loop
        // ควรจัดการ state loading แล้วค่อย redirect ใน useEffect จะดีกว่า
        return <div>Connecting...</div>; 
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim()) {
            sendMessage({
                chatID: cid, // ตอนนี้ cid เป็น string ที่ปลอดภัยแล้ว
                message: inputValue.trim()
            });
            setInputValue("");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
            <div className="flex flex-col h-screen w-full max-w-2xl mx-auto bg-white shadow-lg">
                {/* Header */}
                <header className="flex items-center px-4 py-3 border-b border-gray-200 bg-white sticky top-0 z-10">
                    <div className={`w-10 h-10 rounded-full ${chatInfo.avatarColor} flex items-center justify-center mr-3`}>
                        <span className="text-white text-lg font-bold">{chatInfo.name.charAt(0)}</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">{chatInfo.name}</h2>
                </header>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {/* ใช้ mockMessages หรือ messages จาก socket */}
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-end gap-2 ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'other' && (
                                <div className={`w-8 h-8 rounded-full ${chatInfo.avatarColor} flex-shrink-0 flex items-center justify-center`}>
                                    <span className="text-white text-sm font-bold">{chatInfo.name.charAt(0)}</span>
                                </div>
                            )}
                            <div className={`px-4 py-2 rounded-2xl max-w-xs md:max-w-md ${msg.sender === 'me' ? 'bg-blue-500 text-white rounded-br-lg' : 'bg-gray-200 text-gray-800 rounded-bl-lg'}`}>
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Form */}
                <div className="p-4 bg-white border-t border-gray-200">
                    <form onSubmit={handleSubmit} className="flex items-center space-x-3">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="พิมพ์ข้อความ..."
                            className="flex-1 w-full px-4 py-2 border rounded-full text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            type="submit"
                            className="bg-blue-500 text-white rounded-full p-3 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        >
                            {/* SVG Icon */}
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}