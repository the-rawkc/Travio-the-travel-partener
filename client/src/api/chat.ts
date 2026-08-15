import { apiClient } from './apiClient';
import { User } from '../../../shared/types';

export interface ChatRoom {
    id: string;
    tripId?: {
        id: string;
        destination: string;
        startDate: string;
        endDate: string;
    };
    isGroup: boolean;
    participants: User[];
    lastMessageAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface ChatMessage {
    id: string;
    roomId: string;
    senderId: User;
    content: string;
    messageType: 'text' | 'image' | 'voice';
    mediaUrl?: string;
    createdAt: string;
}

export interface ChatRoomsResponse {
    success: boolean;
    rooms: ChatRoom[];
}

export interface RoomResponse {
    success: boolean;
    room: ChatRoom;
}

export interface MessagesResponse {
    success: boolean;
    messages: ChatMessage[];
}

export interface SendMessageResponse {
    success: boolean;
    message: ChatMessage;
}

export const chatApi = {
    getChatRooms: () =>
        apiClient.get<ChatRoomsResponse>('/chat/rooms'),

    startOrCreateRoom: (recipientId?: string, tripId?: string) =>
        apiClient.post<RoomResponse>('/chat/rooms', { recipientId, tripId }),

    getMessages: (roomId: string) =>
        apiClient.get<MessagesResponse>(`/chat/rooms/${roomId}/messages`),

    sendMessage: (roomId: string, content: string, messageType: 'text' | 'image' | 'voice' = 'text', mediaUrl?: string) =>
        apiClient.post<SendMessageResponse>(`/chat/rooms/${roomId}/messages`, { content, messageType, mediaUrl }),
};
