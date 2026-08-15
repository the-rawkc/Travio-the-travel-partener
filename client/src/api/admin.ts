import { apiClient } from './apiClient';

export interface AdminStatsResponse {
    success: boolean;
    stats: {
        usersCount: number;
        tripsCount: number;
        matchesCount: number;
        bookingsCount: number;
        revenue: number;
        travelStyles: {
            budget: number;
            luxury: number;
            backpacker: number;
            adventure: number;
            leisure: number;
        };
    };
    recentTransactions: Array<{
        id: string;
        packageName: string;
        price: number;
        status: string;
        paymentIntentId: string;
        createdAt: string;
        userId: {
            id: string;
            name: string;
            email: string;
        } | null;
        tripId: {
            id: string;
            destination: string;
        } | null;
    }>;
}

export interface PromoteResponse {
    success: boolean;
    user: {
        id: string;
        name: string;
        email: string;
        role: 'user' | 'admin';
    };
}

export const adminApi = {
    promoteToAdmin: () =>
        apiClient.post<PromoteResponse>('/admin/promote'),

    demoteToUser: () =>
        apiClient.post<PromoteResponse>('/admin/demote'),

    getStats: () =>
        apiClient.get<AdminStatsResponse>('/admin/stats'),
};
