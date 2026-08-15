import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { LogOut, Sun, Moon, Home, Search, MessageSquare, Compass, Globe, ShieldCheck } from 'lucide-react';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, clearAuth, user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const handleLogout = () => {
    clearAuth();
    navigate('/auth');
  };

  const navItems = [
    { label: 'Destinations', to: '/explorer' },
    { label: 'Plan', to: '/plan-trip' },
    { label: 'Match', to: '/travel' },
    { label: 'Social', to: '/social' },
    { label: 'Chat', to: '/chat' },
  ];

  return (
    <nav
      className={`transition-colors duration-200 border-b ${
        theme === 'dark'
          ? 'bg-slate-950/95 border-slate-800 text-slate-100'
          : 'bg-white/90 border-slate-200 text-slate-900 shadow-sm'
      } sticky top-0 z-40 backdrop-blur-xl`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link
            to={isAuthenticated ? '/travel' : '/'}
            className="flex items-center gap-3"
          >
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-red-500 via-red-600 to-rose-500 ring-1 ring-white/10 shadow-lg shadow-red-500/10 flex items-center justify-center">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-lg font-black tracking-tight">TRAVIO</span>
              <span className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Travel made effortless</span>
            </div>
          </Link>
          {isAuthenticated && (
            <div className="hidden xl:flex items-center gap-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      isActive
                        ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-colors ${
                theme === 'dark' ? 'hover:bg-slate-800 text-amber-300' : 'hover:bg-slate-100 text-slate-600'
              }`}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {isAuthenticated ? (
              <>
                <div className="hidden md:flex items-center gap-2 rounded-full bg-slate-900/10 px-2 py-1 border border-slate-800/70 text-slate-300">
                  <span className="text-xs uppercase tracking-[0.26em] text-slate-400">Live</span>
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                </div>
                <div className="hidden md:flex items-center gap-3 border-l border-slate-700/40 pl-3">
                  <Link
                    to="/admin-supervision"
                    className="p-2 rounded-full hover:bg-slate-800/70 text-slate-300 transition"
                    title="SuperAdmin Supervision"
                  >
                    <ShieldCheck className="h-5 w-5" />
                  </Link>

                  <Link
                    to="/social"
                    className="p-2 rounded-full hover:bg-slate-800/70 text-slate-300 transition"
                    title="Social Feed"
                  >
                    <Globe className="h-5 w-5" />
                  </Link>

                  <Link
                    to="/chat"
                    className="p-2 rounded-full hover:bg-slate-800/70 text-slate-300 transition"
                    title="Chats"
                  >
                    <MessageSquare className="h-5 w-5" />
                  </Link>
                </div>

                <div className="flex items-center gap-3 border-l border-slate-700/50 pl-3">
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                  >
                    <div className="text-right hidden lg:block">
                      <p className="text-xs font-semibold">{user?.name}</p>
                      <p className="text-[10px] text-slate-400">{user?.email}</p>
                    </div>

                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt="Avatar"
                        className="h-9 w-9 rounded-full border border-slate-700 object-cover"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-sm">
                        {user?.name ? user.name[0].toUpperCase() : 'U'}
                      </div>
                    )}
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-full hover:bg-red-500/20 text-red-400 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:inline-flex bg-gradient-to-r from-red-500 via-red-600 to-rose-500 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg shadow-red-500/10 hover:scale-[1.01] transition-transform"
              >
                Log In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
