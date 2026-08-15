import { create } from 'zustand';

type Theme = 'light' | 'dark';

interface ThemeState {
    theme: Theme;
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>((set) => {
    // Initialize theme from storage or system pref
    const getInitialTheme = (): Theme => {
        const stored = localStorage.getItem('travio_theme') as Theme | null;
        if (stored === 'light' || stored === 'dark') {
            return stored;
        }
        // Default to dark mode for premium look
        return 'dark';
    };

    const applyTheme = (theme: Theme) => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('travio_theme', theme);
    };

    // Run initial application
    const initialTheme = getInitialTheme();
    applyTheme(initialTheme);

    return {
        theme: initialTheme,
        toggleTheme: () =>
            set((state) => {
                const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
                applyTheme(nextTheme);
                return { theme: nextTheme };
            }),
        setTheme: (theme) =>
            set(() => {
                applyTheme(theme);
                return { theme };
            }),
    };
});
