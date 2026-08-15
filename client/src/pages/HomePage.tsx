import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Compass, MapPin, Users, Sparkles, Globe, Clock3, Calendar } from 'lucide-react';

const featureCards = [
  {
    icon: MapPin,
    title: 'Destination discovery',
    description: 'Choose from curated locations and trending getaway suggestions.',
  },
  {
    icon: Users,
    title: 'Match with travelers',
    description: 'Find compatible company with shared travel plans and budgets.',
  },
  {
    icon: Sparkles,
    title: 'Budget transparency',
    description: 'Split expenses with confidence using easy shared cost tracking.',
  },
];

const trustedStats = [
  { label: 'Destinations', value: '180+' },
  { label: 'Trips planned', value: '14.3K' },
  { label: 'Travelers matched', value: '7.1K' },
  { label: 'Live chats', value: '32K' },
];

const trendingDestinations = [
  {
    name: 'Bali, Indonesia',
    description: 'Oceanfront stays, rice terraces, and local markets.',
    accent: 'from-sky-400 to-indigo-600',
  },
  {
    name: 'Lisbon, Portugal',
    description: 'Historic streets, coastal views, and sunset dining.',
    accent: 'from-fuchsia-500 to-pink-500',
  },
  {
    name: 'Kyoto, Japan',
    description: 'Temples, gardens, and unforgettable food trails.',
    accent: 'from-emerald-400 to-teal-500',
  },
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const handleStart = () => {
    if (isAuthenticated) {
      navigate('/travel');
    } else {
      navigate('/auth');
    }
  };

  return (
    <div className="relative overflow-hidden bg-mesh-dark text-white">
      <div className="absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),transparent_20%),radial-gradient(circle_at_top_right,_rgba(236,72,153,0.16),transparent_22%)] pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(circle_at_bottom,_rgba(168,85,247,0.14),transparent_18%)] pointer-events-none" />

      <main className="relative min-h-[calc(100vh-4rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid gap-12 lg:grid-cols-[1.3fr_0.9fr] items-center">
            <section className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-white/5 px-4 py-2 text-sm text-indigo-100/90 shadow-lg shadow-indigo-500/10 backdrop-blur-xl">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                Unlock travel planning like a premium startup.
              </div>

              <h1 className="text-5xl sm:text-6xl font-black tracking-tight leading-tight">
                Your next journey begins with smart planning, shared budgets, and perfect travel matches.
              </h1>

              <p className="max-w-2xl text-lg leading-relaxed text-slate-300">
                Travio brings destination discovery, group coordination, and expense management into one beautiful, modern interface that feels like a pro travel website.
              </p>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <button
                  onClick={handleStart}
                  className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-purple-500 px-8 py-3 text-base font-semibold text-white shadow-2xl shadow-indigo-500/20 transition-transform hover:-translate-y-0.5 hover:shadow-indigo-500/30"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                </button>
                <button
                  onClick={() => navigate('/explorer')}
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-8 py-3 text-base font-semibold text-slate-100 transition hover:border-slate-200/20 hover:bg-white/10"
                >
                  Explore destinations
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {trustedStats.map((item) => (
                  <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 px-4 py-5 text-center backdrop-blur-xl shadow-sm shadow-slate-950/20">
                    <p className="text-2xl font-black text-white">{item.value}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="relative rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
              <div className="absolute -left-16 top-8 h-44 w-44 rounded-full bg-indigo-500/10 blur-3xl" />
              <div className="absolute right-6 bottom-10 h-28 w-28 rounded-full bg-sky-400/10 blur-3xl" />

              <div className="relative z-10 space-y-8">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-sky-300/90">
                  <Sparkles className="h-4 w-4" />
                  Premium travel experience
                </div>

                <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/90 p-6 shadow-lg shadow-slate-950/30">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Featured itinerary</p>
                      <h2 className="mt-3 text-2xl font-extrabold">12-day Bali escape</h2>
                    </div>
                    <div className="rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-500 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white shadow-lg shadow-sky-500/10">
                      Live now
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-900/90 p-4 border border-white/5">
                      <p className="text-xs uppercase tracking-[0.26em] text-slate-400">Trip length</p>
                      <p className="mt-3 text-xl font-semibold">12 days</p>
                    </div>
                    <div className="rounded-3xl bg-slate-900/90 p-4 border border-white/5">
                      <p className="text-xs uppercase tracking-[0.26em] text-slate-400">Group size</p>
                      <p className="mt-3 text-xl font-semibold">6 travelers</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 text-slate-300">
                    <div className="flex items-center justify-between gap-4 rounded-3xl bg-slate-900/80 px-4 py-4 border border-white/5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Destination</p>
                        <p className="mt-2 text-lg font-semibold">Ubud, Bali</p>
                      </div>
                      <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">Popular</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-3xl bg-slate-900/80 px-4 py-4 border border-white/5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Budget</p>
                        <p className="mt-2 text-lg font-semibold">$1,380 / person</p>
                      </div>
                      <span className="rounded-full bg-slate-800/70 px-3 py-1 text-xs text-slate-300">Budget friendly</span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-3xl bg-slate-900/80 px-4 py-5 border border-white/5">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Departure</p>
                    <p className="mt-3 text-lg font-semibold">May 12</p>
                  </div>
                  <div className="rounded-3xl bg-slate-900/80 px-4 py-5 border border-white/5">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Return</p>
                    <p className="mt-3 text-lg font-semibold">May 23</p>
                  </div>
                  <div className="rounded-3xl bg-slate-900/80 px-4 py-5 border border-white/5">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Travel mode</p>
                    <p className="mt-3 text-lg font-semibold">Curated flight + stay</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <section className="border-t border-white/10 bg-slate-950/70 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-sm uppercase tracking-[0.3em] text-sky-300/90">Why Travio</p>
              <h2 className="mt-4 text-3xl sm:text-4xl font-bold">Everything a modern travel brand should feel like.</h2>
              <p className="mt-4 text-slate-400">A premium interface built to deliver memorable planning, social matching, and transparent budgeting in one experience.</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {featureCards.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="group overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/85 p-8 text-left shadow-2xl shadow-slate-950/30 transition hover:-translate-y-1 hover:border-sky-500/20">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500/20 to-indigo-500/10 text-sky-300 shadow-inner shadow-sky-500/5">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-white">{item.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-400">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-8">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Trending itineraries</p>
                <h2 className="mt-3 text-3xl font-bold text-white">Discover top curated destinations</h2>
              </div>
              <button
                onClick={() => navigate('/explorer')}
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                View explorer
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {trendingDestinations.map((destination) => (
                <div key={destination.name} className={`rounded-[2rem] border border-white/10 bg-gradient-to-br ${destination.accent} p-6 text-white shadow-2xl shadow-slate-950/25 transition hover:-translate-y-1`}>
                  <div className="rounded-3xl bg-white/10 p-4 inline-flex">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="mt-6 text-2xl font-bold">{destination.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-200">{destination.description}</p>
                  <div className="mt-6 grid gap-3 text-sm text-slate-100">
                    <div className="flex items-center gap-2">
                      <Clock3 className="h-4 w-4" />
                      <span>Best time: Apr – Sep</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Starting at $1,200 / person</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
