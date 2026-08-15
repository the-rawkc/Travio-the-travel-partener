import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useNotificationStore } from '../store/useNotificationStore';
import {
    Send,
    MessageSquare,
    Users,
    Compass,
    ChevronRight,
    Layers
} from 'lucide-react';
import { chatApi, ChatRoom, ChatMessage } from '../api/chat';
import { socket } from '../socket';

const ChatPage: React.FC = () => {
    const navigate = useNavigate();
    const addToast = useNotificationStore((state) => state.addToast);
    const currentUser = useAuthStore((state) => state.user);

    // States
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loadingRooms, setLoadingRooms] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);

    // Scroll ref
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Fetch all chat rooms
    const fetchRooms = async () => {
        try {
            setLoadingRooms(true);
            const res = await chatApi.getChatRooms();
            setRooms(res.rooms);
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to fetch chat logs', 'error');
        } finally {
            setLoadingRooms(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    // Fetch messages when activeRoom changes
    const fetchMessages = async (roomId: string) => {
        try {
            setLoadingMessages(true);
            const res = await chatApi.getMessages(roomId);
            setMessages(res.messages);
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to load conversation history', 'error');
        } finally {
            setLoadingMessages(false);
        }
    };

    // Scroll to bottom helper
    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, loadingMessages]);

    // Handle active room switches and Socket listeners
    useEffect(() => {
        if (!activeRoom) return;

        fetchMessages(activeRoom.id);

        // Dynamic Websocket integration
        socket.connect();
        socket.emit('join_chat_room', activeRoom.id);

        socket.on('new_message', (newMsg: ChatMessage) => {
            // Append if it's the current room
            if (newMsg.roomId === activeRoom.id) {
                setMessages(prev => [...prev, newMsg]);

                // Update room's last message time locally in the sidebar
                setRooms(prev =>
                    prev.map(r => r.id === activeRoom.id ? { ...r, lastMessageAt: new Date().toISOString() } : r)
                );
            }
        });

        return () => {
            socket.emit('leave_chat_room', activeRoom.id);
            socket.disconnect();
            socket.off('new_message');
        };
    }, [activeRoom]);

    // Send message submit
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeRoom || !inputMessage.trim()) return;

        const content = inputMessage.trim();
        setInputMessage('');

        try {
            const res = await chatApi.sendMessage(activeRoom.id, content);
            setMessages(prev => [...prev, res.message]);

            // Update room last updated timestamp
            setRooms(prev =>
                prev.map(r => r.id === activeRoom.id ? { ...r, lastMessageAt: new Date().toISOString() } : r)
            );
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to deliver message', 'error');
        }
    };

    // Get recipient display attributes
    const getRoomDisplayName = (room: ChatRoom) => {
        if (room.isGroup) {
            return room.tripId ? `Group: Trip to ${room.tripId.destination}` : 'Group Chat';
        }
        const partner = room.participants.find(p => p.id !== currentUser?.id);
        return partner ? partner.name : 'Traveler';
    };

    const getRoomDisplayEmail = (room: ChatRoom) => {
        if (room.isGroup) {
            return 'Collaborative Itinerary Room';
        }
        const partner = room.participants.find(p => p.id !== currentUser?.id);
        return partner ? partner.email : '';
    };

    const getRoomDisplayAvatar = (room: ChatRoom) => {
        if (room.isGroup) return undefined;
        const partner = room.participants.find(p => p.id !== currentUser?.id);
        return partner?.avatarUrl || undefined;
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 h-[calc(100vh-6rem)] min-h-[480px]">
            <div className="grid grid-cols-1 md:grid-cols-3 h-full bg-slate-900 border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl">

                {/* Left Sidebar: Rooms List */}
                <div className="border-r border-slate-700/80 flex flex-col h-full bg-slate-950/40">
                    <div className="p-4 border-b border-slate-700/80">
                        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-indigo-400" />
                            Conversations
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Real-time chats with your travel buddies</p>
                    </div>

                    {loadingRooms ? (
                        <div className="flex-grow flex justify-center items-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                        </div>
                    ) : rooms.length === 0 ? (
                        <div className="flex-grow flex flex-col justify-center items-center text-center p-6 gap-3">
                            <Compass className="w-10 h-10 text-slate-500" />
                            <h4 className="text-sm font-semibold text-slate-350">No chats started yet</h4>
                            <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
                                Connect with compatible travelers on the matcher dashboard or create trips to begin.
                            </p>
                            <button
                                onClick={() => navigate('/travel')}
                                className="mt-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 px-3 rounded-lg shadow-sm"
                            >
                                Find Companion Matches
                            </button>
                        </div>
                    ) : (
                        <div className="flex-grow overflow-y-auto divide-y divide-slate-800/40">
                            {rooms.map((room) => {
                                const isSelected = activeRoom?.id === room.id;
                                const avatar = getRoomDisplayAvatar(room);
                                const displayName = getRoomDisplayName(room);

                                return (
                                    <button
                                        key={room.id}
                                        onClick={() => setActiveRoom(room)}
                                        className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${isSelected
                                            ? 'bg-slate-800'
                                            : 'hover:bg-slate-900/60'
                                            }`}
                                    >
                                        {room.isGroup ? (
                                            <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                                                <Users className="w-5 h-5" />
                                            </div>
                                        ) : avatar ? (
                                            <img
                                                src={avatar}
                                                alt={displayName}
                                                className="w-10 h-10 rounded-full object-cover border border-slate-700"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                                                {displayName[0].toUpperCase()}
                                            </div>
                                        )}

                                        <div className="flex-grow min-w-0">
                                            <h4 className="text-sm font-bold text-slate-205 truncate flex justify-between items-baseline">
                                                {displayName}
                                            </h4>
                                            <p className="text-xs text-slate-400 truncate mt-0.5">
                                                {getRoomDisplayEmail(room)}
                                            </p>
                                        </div>

                                        <ChevronRight className="w-4 h-4 text-slate-500" />
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Right Panel: Messages View */}
                <div className="md:col-span-2 flex flex-col h-full bg-slate-900/10">
                    {activeRoom ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-slate-700/80 bg-slate-950/20 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    {activeRoom.isGroup ? (
                                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                                            <Users className="w-5 h-5" />
                                        </div>
                                    ) : getRoomDisplayAvatar(activeRoom) ? (
                                        <img
                                            src={getRoomDisplayAvatar(activeRoom)}
                                            alt={getRoomDisplayName(activeRoom)}
                                            className="w-10 h-10 rounded-full object-cover border border-slate-700"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white text-sm font-bold">
                                            {getRoomDisplayName(activeRoom)[0].toUpperCase()}
                                        </div>
                                    )}

                                    <div>
                                        <h3 className="text-sm font-bold text-slate-100">
                                            {getRoomDisplayName(activeRoom)}
                                        </h3>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {activeRoom.isGroup ? 'Group Conversation' : 'Direct Message'}
                                        </p>
                                    </div>
                                </div>

                                {activeRoom.tripId && (
                                    <button
                                        onClick={() => navigate(`/travel-trip/${activeRoom.tripId?.id}`)}
                                        className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold bg-indigo-600/10 py-1.5 px-3 rounded-lg border border-indigo-500/20 transition-all"
                                    >
                                        <Layers className="w-3.5 h-3.5" />
                                        View Workspace
                                    </button>
                                )}
                            </div>

                            {/* Messages Content */}
                            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-950/10">
                                {loadingMessages ? (
                                    <div className="h-full flex justify-center items-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="h-full flex flex-col justify-center items-center text-center p-6 text-slate-500 gap-2">
                                        <MessageSquare className="w-8 h-8 opacity-40 animate-pulse" />
                                        <p className="text-xs">No messages yet. Send a greeting to start chatting!</p>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isMe = msg.senderId.id === currentUser?.id;
                                        const date = new Date(msg.createdAt);
                                        const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                                        return (
                                            <div
                                                key={msg.id}
                                                className={`flex gap-2.5 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'
                                                    }`}
                                            >
                                                {/* Avatar */}
                                                {!isMe && (
                                                    msg.senderId.avatarUrl ? (
                                                        <img
                                                            src={msg.senderId.avatarUrl}
                                                            alt={msg.senderId.name}
                                                            className="w-8 h-8 rounded-full object-cover border border-slate-700 flex-shrink-0 mt-0.5"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                                                            {msg.senderId.name[0].toUpperCase()}
                                                        </div>
                                                    )
                                                )}

                                                <div>
                                                    {/* Sender name for group chats */}
                                                    {!isMe && activeRoom.isGroup && (
                                                        <span className="text-[10px] font-bold text-slate-400 block mb-0.5 ml-1">
                                                            {msg.senderId.name}
                                                        </span>
                                                    )}

                                                    {/* Text Bubble */}
                                                    <div
                                                        className={`rounded-2xl px-4 py-2 text-sm shadow-sm leading-relaxed break-words ${isMe
                                                            ? 'bg-indigo-600 text-white rounded-tr-none'
                                                            : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/50'
                                                            }`}
                                                    >
                                                        {msg.content}
                                                    </div>

                                                    {/* Timestamp */}
                                                    <span
                                                        className={`text-[9px] text-slate-500 mt-1 block ${isMe ? 'text-right mr-1' : 'ml-1'
                                                            }`}
                                                    >
                                                        {formattedTime}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Chat Input form */}
                            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-700/80 bg-slate-950/20 flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    value={inputMessage}
                                    onChange={(e) => setInputMessage(e.target.value)}
                                    className="flex-grow bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                                />
                                <button
                                    type="submit"
                                    disabled={!inputMessage.trim()}
                                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-750 disabled:text-slate-500 text-white p-2.5 rounded-xl transition shadow-lg shadow-indigo-600/20"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </form>
                        </>
                    ) : (
                        /* Selected Chat Room Placeholder */
                        <div className="flex-grow flex flex-col justify-center items-center text-center p-12 gap-4">
                            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 border border-slate-700">
                                <MessageSquare className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-205">Your Travel Conversations</h3>
                                <p className="text-slate-400 text-xs mt-1 max-w-[280px] leading-relaxed mx-auto">
                                    Select a DM thread or group itinerary chat room on the left side list to start messaging.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default ChatPage;
