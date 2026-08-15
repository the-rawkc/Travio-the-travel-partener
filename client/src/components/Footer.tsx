import React from 'react';
import { useThemeStore } from '../store/useThemeStore';

const Footer: React.FC = () => {
  const theme = useThemeStore((state) => state.theme);

  return (
    <footer
      className={`py-10 transition-colors duration-200 mt-auto ${
        theme === 'dark'
          ? 'bg-slate-950 border-t border-slate-800 text-slate-300'
          : 'bg-slate-100 border-t border-slate-200 text-slate-600'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr] items-start">
          <div className="space-y-3">
            <p className="text-lg font-bold text-white">Travio</p>
            <p className="max-w-sm text-sm text-slate-400">
              Build shared trips, match with travel partners, and manage your itinerary with confidence. Designed to feel as polished as the best travel brands online.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Company</h3>
            <div className="space-y-2 text-sm">
              <a href="#" className="block hover:text-white transition-colors">About</a>
              <a href="#" className="block hover:text-white transition-colors">Careers</a>
              <a href="#" className="block hover:text-white transition-colors">Blog</a>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Support</h3>
            <div className="space-y-2 text-sm">
              <a href="#" className="block hover:text-white transition-colors">Help Center</a>
              <a href="#" className="block hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="block hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800/50 pt-6 text-sm text-slate-500 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Travio. All rights reserved.</span>
          <span>Crafted by <strong className="text-white">The-RAWK-C</strong></span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
