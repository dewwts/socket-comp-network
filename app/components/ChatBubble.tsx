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
            <div className="flex justify-end mb-4">
                <div className="flex max-w-xs lg:max-w-md bg-gray-800 text-white rounded-lg p-3">
                    <div className="flex flex-col">
                        <p className="text-sm">{content}</p>
                        <span className="text-xs text-gray-300 mt-1 self-end">
                            {formatTime(timestamp)}
                        </span>
                    </div>
                </div>
                {showAvatar && (
                    <div className="w-9 h-9 rounded-full flex items-center justify-center ml-2">
                        <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center`}>
                            <span className="text-white text-sm font-semibold">
                                {senderName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="flex mb-4">
            {showAvatar && (
                <div className="w-9 h-9 rounded-full flex items-center justify-center mr-2">
                    <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center`}>
                        <span className="text-white text-sm font-semibold">
                            {senderName.charAt(0).toUpperCase()}
                        </span>
                    </div>
                </div>
            )}
            <div className="flex max-w-xs lg:max-w-md bg-white rounded-lg p-3 shadow-sm border border-gray-200">
                <div className="flex flex-col">
                    <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-semibold text-gray-900">{senderName}</span>
                        <span className="text-xs text-gray-500">{formatTime(timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-700">{content}</p>
                </div>
            </div>
        </div>
    );
}
