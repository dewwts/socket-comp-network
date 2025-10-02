'use client'
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthProvider';
import { getAllUsersWithPresence, createGroupChat, UserWithPresence } from '@/app/lib/supabase/queries';

const BLACK_AVATAR_COLORS = [
    'bg-gray-700', 'bg-gray-800', 'bg-gray-900',
    'bg-slate-700', 'bg-slate-800', 'bg-slate-900',
    'bg-zinc-700', 'bg-zinc-800', 'bg-zinc-900'
];

function getAvatarColor(userId: string): string {
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return BLACK_AVATAR_COLORS[hash % BLACK_AVATAR_COLORS.length];
}

export default function CreateGroup() {
    const router = useRouter();
    const { user } = useAuth();
    const [users, setUsers] = useState<UserWithPresence[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [groupName, setGroupName] = useState('');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user) return;

        const loadUsers = async () => {
            setLoading(true);
            const data = await getAllUsersWithPresence();
            // Filter out current user
            const filteredUsers = data.filter(u => u.id !== user?.id);
            setUsers(filteredUsers);
            setLoading(false);
        };

        loadUsers();
    }, [user]);

    const toggleUser = (userId: string) => {
        const newSelected = new Set(selectedUsers);
        if (newSelected.has(userId)) {
            newSelected.delete(userId);
        } else {
            newSelected.add(userId);
        }
        setSelectedUsers(newSelected);
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim()) {
            setError('Please enter a group name');
            return;
        }

        if (selectedUsers.size < 2) {
            setError('Please select at least 2 members');
            return;
        }

        setCreating(true);
        setError(null);

        try {
            const chatId = await createGroupChat(groupName.trim(), Array.from(selectedUsers));
            if (chatId) {
                router.push(`/auth/chat/${chatId}`);
            } else {
                setError('Failed to create group chat');
            }
        } catch (err) {
            setError('An error occurred while creating the group');
            console.error(err);
        } finally {
            setCreating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-white">
            {/* Header - Fixed */}
            <header className="px-4 py-3 border-b border-gray-200 bg-white flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Back"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1 className="text-lg font-bold text-gray-900">New Group</h1>
                </div>
                <button
                    onClick={handleCreateGroup}
                    disabled={creating || selectedUsers.size < 2 || !groupName.trim()}
                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                    {creating ? 'Creating...' : 'Create'}
                </button>
            </header>

            {/* Group Name Input */}
            <div className="px-4 py-4 border-b border-gray-100 bg-white">
                {error && (
                    <div className="mb-3 bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-lg text-sm" role="alert">
                        <span className="block">{error}</span>
                    </div>
                )}
                <input
                    type="text"
                    id="groupName"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Group name..."
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:bg-white transition-all"
                />
            </div>

            {/* Selected Count */}
            <div className="px-4 py-2 bg-gray-50 sticky top-0 z-5">
                <p className="text-xs font-semibold text-gray-500 uppercase">
                    {selectedUsers.size} member{selectedUsers.size !== 1 ? 's' : ''} selected
                    {selectedUsers.size > 0 && selectedUsers.size < 2 && (
                        <span className="text-red-500 ml-2 normal-case">(Select at least 2)</span>
                    )}
                </p>
            </div>

            {/* User List - Scrollable */}
            <div className="flex-1 overflow-y-auto bg-white">
                {users.map((user) => (
                    <div
                        key={user.id}
                        className={`flex items-center px-4 py-3 cursor-pointer transition-colors active:bg-gray-100 border-b border-gray-50 ${
                            selectedUsers.has(user.id) ? 'bg-gray-100' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => toggleUser(user.id)}
                    >
                        <div className="relative">
                            <div className={`w-12 h-12 rounded-full ${getAvatarColor(user.id)} flex items-center justify-center`}>
                                <span className="text-white text-base font-semibold">
                                    {(user.username || user.email).charAt(0).toUpperCase()}
                                </span>
                            </div>
                            {user.presence?.status === 'online' && (
                                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                            )}
                        </div>

                        <div className="flex-grow ml-3 min-w-0">
                            <p className="font-semibold text-gray-900 text-sm truncate">{user.username || user.email.split('@')[0]}</p>
                            <p className={`text-xs ${user.presence?.status === 'online' ? 'text-green-600' : 'text-gray-500'}`}>
                                {user.presence?.status === 'online' ? 'Active now' : 'Offline'}
                            </p>
                        </div>

                        {/* Checkbox */}
                        <div className="ml-2">
                            <input
                                type="checkbox"
                                checked={selectedUsers.has(user.id)}
                                onChange={() => toggleUser(user.id)}
                                className="w-5 h-5 text-gray-900 border-gray-300 rounded focus:ring-gray-800"
                            />
                        </div>
                    </div>
                ))}

                {users.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 px-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <p className="text-gray-500 text-sm font-medium">No users available</p>
                        <p className="text-gray-400 text-xs mt-1">Add users to create a group</p>
                    </div>
                )}
            </div>
        </div>
    );
}
