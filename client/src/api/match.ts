import { apiClient } from './apiClient';
import { User } from '../../../shared/types';

export interface PotentialMatch extends Partial<User> {
    compatibility: number;
}

export interface MatchesResponse {
    success: boolean;
    matches: PotentialMatch[];
}

export interface SwipeResponse {
    success: boolean;
    isMatch: boolean;
    message: string;
}

export const matchApi = {
    getPotentialMatches: (destination?: string, budget?: number) => {
        const params: any = {};
        if (destination) params.destination = destination;
        if (budget) params.budget = budget;
        return apiClient.get<MatchesResponse>('/match/potential', { params });
    },

    swipeMatch: (targetUserId: string, status: 'liked' | 'disliked') =>
        apiClient.post<SwipeResponse>('/match/swipe', { targetUserId, status }),
};
