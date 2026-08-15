import { create } from 'zustand';
import { User } from '../../../shared/types';

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, accessToken: string) => void;
    clearAuth: () => void;
    updateUser: (updatedUser: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => {
    // Load initial values from localStorage under development
    const localUser = localStorage.getItem('travio_user');
    const localToken = localStorage.getItem('travio_token');

    return {
        user: localUser ? JSON.parse(localUser) : null,
        accessToken: localToken || null,
        isAuthenticated: !!localToken,

        setAuth: (user, accessToken) => {
            localStorage.setItem('travio_user', JSON.stringify(user));
            localStorage.setItem('travio_token', accessToken);
            set({ user, accessToken, isAuthenticated: true });
        },

        clearAuth: () => {
            localStorage.removeItem('travio_user');
            localStorage.removeItem('travio_token');
            set({ user: null, accessToken: null, isAuthenticated: false });
        },

        updateUser: (updatedUser) => {
            set((state) => {
                if (!state.user) return state;
                const newUserData = { ...state.user, ...updatedUser };
                localStorage.setItem('travio_user', JSON.stringify(newUserData));
                return { user: newUserData };
            });
        },
    };
});
