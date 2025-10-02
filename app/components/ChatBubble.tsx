import React from 'react';

interface ChatBubbleProps {
    content: string;
    senderName: string;
    timestamp: string;
    isMyMessage: boolean;
    avatarColor?: string;
    showAvatar?: boolean;
}

export default function ChatBubble({
    content,
    senderName,
    timestamp,
    isMyMessage,
    avatarColor = 'bg-gray-800',
    showAvatar = true
}: ChatBubbleProps) {
    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (isMyMessage) {
        return (
            <div className="flex justify-end mb-2">
                <div className="flex flex-col max-w-[70%] lg:max-w-md">
                    <div className="bg-gray-900 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 shadow-sm">
                        <p className="text-[15px] leading-relaxed break-words">{content}</p>
                    </div>
                    <span className="text-[11px] text-gray-500 mt-0.5 self-end px-1">
                        {formatTime(timestamp)}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex mb-2">
            {showAvatar ? (
                <div className="w-8 h-8 rounded-full flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                    <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center`}>
                        <span className="text-white text-xs font-semibold">
                            {senderName.charAt(0).toUpperCase()}
                        </span>
                    </div>
                </div>
            ) : (
                <div className="w-8 mr-2 flex-shrink-0" />
            )}
            <div className="flex flex-col max-w-[70%] lg:max-w-md">
                {showAvatar && (
                    <span className="text-[12px] font-medium text-gray-700 mb-1 px-1">{senderName}</span>
                )}
                <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-2.5 shadow-sm border border-gray-200">
                    <p className="text-[15px] leading-relaxed text-gray-800 break-words">{content}</p>
                </div>
                <span className="text-[11px] text-gray-500 mt-0.5 px-1">
                    {formatTime(timestamp)}
                </span>
            </div>
        </div>
    );
}
