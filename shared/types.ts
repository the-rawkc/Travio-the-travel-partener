// Shared types for Travio Social Travel Platform

export interface User {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
    coverPhotoUrl?: string;
    bio?: string;
    gender?: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
    age?: number;
    languages: string[];
    travelStyle: ('budget' | 'luxury' | 'backpacker' | 'adventure' | 'leisure')[];
    interests: string[];
    verified: boolean;
    wishlist: string[];
    travelHistory: string[];
    followers: string[]; // User IDs
    following: string[]; // User IDs
    role?: 'user' | 'admin';
    createdAt: string;
}

export interface Trip {
    id: string;
    creatorId: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    maxMembers: number;
    members: {
        userId: string;
        role: 'creator' | 'member' | 'pending';
    }[];
    description?: string;
    isPrivate: boolean;
    activities: {
        id?: string;
        day: number;
        time?: string;
        description: string;
        estimatedCost?: number;
    }[];
    checklist?: {
        id: string;
        title: string;
        isCompleted: boolean;
        assignedTo?: string;
    }[];
    createdAt: string;
    updatedAt?: string;
}

export interface ChatRoom {
    id: string;
    tripId?: string;
    isGroup: boolean;
    participants: string[];
    lastMessageAt: string;
}

export interface Message {
    id: string;
    roomId: string;
    senderId: string;
    content: string;
    messageType: 'text' | 'image' | 'voice';
    mediaUrl?: string;
    readBy: {
        userId: string;
        readAt: string;
    }[];
    createdAt: string;
}

export interface Expense {
    id: string;
    tripId: string;
    paidById: string;
    amount: number;
    description: string;
    currency: string;
    splitDetails: {
        userId: string;
        share: number; // Share percentage/fraction (0.0 to 1.0)
    }[];
    createdAt: string;
}
