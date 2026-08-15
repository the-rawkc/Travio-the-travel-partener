import { apiClient } from './apiClient';
import { User } from '../../../shared/types';

export interface UserProfileResponse {
    success: boolean;
    user: User & {
        followers: Array<{ id: string; name: string; avatarUrl?: string }>;
        following: Array<{ id: string; name: string; avatarUrl?: string }>;
    };
}

export const usersApi = {
    updateProfile: (profile: Partial<User>) =>
        apiClient.put<{ success: boolean; message: string; user: User }>('/users/profile', profile),

    getUserProfile: (id: string) =>
        apiClient.get<UserProfileResponse>(`/users/${id}`),

    followUser: (id: string) =>
        apiClient.post<{ success: boolean; message: string }>(`/users/${id}/follow`),

    unfollowUser: (id: string) =>
        apiClient.post<{ success: boolean; message: string }>(`/users/${id}/unfollow`),

    toggleWishlist: (destination: string) =>
        apiClient.post<{ success: boolean; wishlist: string[]; message: string }>('/users/wishlist', {
            destination,
        }),

    addTravelHistory: (destination: string) =>
        apiClient.post<{ success: boolean; travelHistory: string[]; message: string }>('/users/history', {
            destination,
        }),
};
