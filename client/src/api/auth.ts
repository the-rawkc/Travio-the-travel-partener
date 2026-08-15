import { apiClient } from './apiClient';
import { User } from '../../../shared/types';

export interface AuthResponse {
    success: boolean;
    accessToken: string;
    user: User;
}

export interface RegisterParams {
    name: string;
    email: string;
    password?: string;
}

export interface LoginParams {
    email: string;
    password?: string;
}

export const authApi = {
    register: (params: RegisterParams) =>
        apiClient.post<AuthResponse>('/auth/register', params),

    login: (params: LoginParams) =>
        apiClient.post<AuthResponse>('/auth/login', params),

    logout: () =>
        apiClient.post<{ success: boolean; message: string }>('/auth/logout'),

    refresh: () =>
        apiClient.post<AuthResponse>('/auth/refresh'),

    getMe: () =>
        apiClient.get<{ success: boolean; user: User }>('/auth/me'),

    forgotPassword: (email: string) =>
        apiClient.post<{ success: boolean; message: string; developmentResetToken?: string }>(
            '/auth/forgot-password',
            { email }
        ),

    resetPassword: (token: string, passwordHash: string) =>
        apiClient.post<{ success: boolean; message: string }>('/auth/reset-password', {
            token,
            password: passwordHash,
        }),
};
