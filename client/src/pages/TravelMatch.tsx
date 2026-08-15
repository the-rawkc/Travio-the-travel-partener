import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificationStore } from '../store/useNotificationStore';
import {
  Heart,
  X,
  Sparkles,
  MapPin,
  Compass,
  Search,
  Users,
  Languages,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { matchApi, PotentialMatch } from '../api/match';

const TravelMatch: React.FC = () => {
  const navigate = useNavigate();
  const addToast = useNotificationStore((state) => state.addToast);

  // States
  const [matches, setMatches] = useState<PotentialMatch[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchDest, setSearchDest] = useState('');
  const [activeTab, setActiveTab] = useState<'swipe' | 'grid'>('swipe');
  const [matchedUser, setMatchedUser] = useState<PotentialMatch | null>(null);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  // Fetch Potential Matches
  const fetchMatches = async (dest?: string) => {
    try {
      setLoading(true);
      const res = await matchApi.getPotentialMatches(dest);
      setMatches(res.matches);
      setCurrentIndex(0);
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'Failed to search travel companions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMatches(searchDest);
  };

  const handleClear = () => {
    setSearchDest('');
    fetchMatches();
  };

  // Perform Swipe (Like / Dislike)
  const handleSwipe = async (status: 'liked' | 'disliked') => {
    if (currentIndex >= matches.length) return;
    const targetUser = matches[currentIndex];

    // Set swipe animation state
    setSwipeDirection(status === 'liked' ? 'right' : 'left');

    try {
      // Small timeout to allow css animations to finish before shifting index
      setTimeout(async () => {
        try {
          const res = await matchApi.swipeMatch(targetUser.id!, status);
          if (res.isMatch) {
            setMatchedUser(targetUser);
          }
          setCurrentIndex(prev => prev + 1);
          setSwipeDirection(null);
        } catch (err: any) {
          console.error(err);
          addToast(err.message || 'Error processing swipe action', 'error');
          setSwipeDirection(null);
        }
      }, 300);
    } catch (err: any) {
      console.error(err);
      setSwipeDirection(null);
    }
  };

  // Grid version Swipe
  const handleGridAction = async (targetUser: PotentialMatch, status: 'liked' | 'disliked') => {
    try {
      const res = await matchApi.swipeMatch(targetUser.id!, status);
      if (res.isMatch) {
        setMatchedUser(targetUser);
      }
      setMatches(prev => prev.filter(m => m.id !== targetUser.id));
      addToast(status === 'liked' ? `Liked ${targetUser.name}!` : `Dismissed ${targetUser.name}`, 'info');
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'Error swiping traveler', 'error');
    }
  };

  const currentProfile = matches[currentIndex];
  const hasProfiles = currentProfile && currentIndex < matches.length;

  return (
    <div className="py-10 px-4 max-w-4xl mx-auto flex flex-col items-center">
      {/* Header section */}
      <div className="w-full text-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center justify-center gap-2">
          <Sparkles className="text-yellow-400 w-8 h-8 animate-pulse" />
          Find Companion Matches
        </h1>
        <p className="text-slate-400 mt-2">
          Discover compatible travel buddies with matching interests and wishlists
        </p>
      </div>

      {/* Tabs and Search Filters */}
      <div className="w-full flex flex-col md:flex-row justify-between items-center gap-4 mb-8 bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('swipe')}
            className={`flex-1 md:flex-none py-2 px-4 rounded-lg text-sm font-semibold transition-all ${activeTab === 'swipe'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
          >
            <Compass className="w-4 h-4 inline-block mr-1.5" />
            Swipe Cards
          </button>
          <button
            onClick={() => setActiveTab('grid')}
            className={`flex-1 md:flex-none py-2 px-4 rounded-lg text-sm font-semibold transition-all ${activeTab === 'grid'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
          >
            <Users className="w-4 h-4 inline-block mr-1.5" />
            Browse Directory
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto max-w-sm">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Filter by wishlist destination..."
              value={searchDest}
              onChange={(e) => setSearchDest(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-800/80 border border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            Filter
          </button>
          {searchDest && (
            <button
              type="button"
              onClick={handleClear}
              className="bg-slate-700 hover:bg-slate-650 text-slate-250 px-3 py-2 rounded-lg text-sm"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-[350px] w-full">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : activeTab === 'swipe' ? (
        /* Swipe Tinder Cards View */
        <div className="relative w-full max-w-[360px] h-[520px] flex flex-col justify-between">
          {hasProfiles ? (
            <div
              className={`flex-grow bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${swipeDirection === 'left'
                ? '-translate-x-full rotate-[-12deg] opacity-0 scale-90'
                : swipeDirection === 'right'
                  ? 'translate-x-full rotate-[12deg] opacity-0 scale-90'
                  : 'translate-x-0 rotate-0 opacity-100 scale-100'
                }`}
            >
              {/* Top half / Image avatar/gradient & compatibility */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-500/20">
                    <Sparkles className="w-3.5 h-3.5" />
                    {currentProfile.compatibility}% MATCH
                  </div>
                  {currentProfile.gender && (
                    <span className="text-xs font-semibold px-2 py-0.5 roundedbg-slate-700 text-slate-350 capitalize">
                      {currentProfile.gender}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 mb-4">
                  {currentProfile.avatarUrl ? (
                    <img
                      src={currentProfile.avatarUrl}
                      alt={currentProfile.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500/50"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white text-xl font-bold font-serif shadow-lg">
                      {currentProfile.name ? currentProfile.name[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-slate-100 flex items-center gap-1.5">
                      {currentProfile.name}
                      {currentProfile.age && <span className="text-slate-400 font-normal">, {currentProfile.age}</span>}
                    </h3>
                    <div className="text-slate-400 text-xs flex items-center gap-1 mt-1">
                      <Languages className="w-3.5 h-3.5 text-indigo-400" />
                      {currentProfile.languages && currentProfile.languages.length > 0
                        ? currentProfile.languages.join(', ')
                        : 'English'}
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-slate-350 text-sm leading-relaxed mb-4 italic">
                  "{currentProfile.bio || 'Hi! Looking for like-minded companions to explore new hotspots and share stays.'}"
                </p>

                {/* Travel styles & wishlist */}
                <div className="space-y-3 mb-6">
                  {currentProfile.travelStyle && currentProfile.travelStyle.length > 0 && (
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 block mb-1">
                        Travel Style
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {currentProfile.travelStyle.map((s, idx) => (
                          <span
                            key={idx}
                            className="bg-indigo-500/10 text-indigo-400 text-xs font-semibold px-2 py-0.5 rounded border border-indigo-500/20 capitalize"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentProfile.interests && currentProfile.interests.length > 0 && (
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-pink-400 block mb-1">
                        Interests
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {currentProfile.interests.map((i, idx) => (
                          <span
                            key={idx}
                            className="bg-pink-500/10 text-pink-400 text-xs font-semibold px-2 py-0.5 rounded border border-pink-500/20"
                          >
                            {i}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentProfile.wishlist && currentProfile.wishlist.length > 0 && (
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                        Wishlist Destinations
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {currentProfile.wishlist.map((d, idx) => (
                          <span
                            key={idx}
                            className="bg-slate-700 text-slate-300 text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1"
                          >
                            <MapPin className="w-3 h-3 text-red-400" />
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-around items-center pt-4 border-t border-slate-700/50">
                <button
                  onClick={() => handleSwipe('disliked')}
                  className="bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-full p-4 transition-all duration-200 border border-rose-500/20 shadow-lg"
                >
                  <X className="w-6 h-6" />
                </button>
                <button
                  onClick={() => handleSwipe('liked')}
                  className="bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white rounded-full p-4 transition-all duration-200 border border-emerald-500/20 shadow-lg focus:outline-none"
                >
                  <Heart className="w-6 h-6 fill-current" />
                </button>
              </div>
            </div>
          ) : (
            /* Empty state for swipe cards */
            <div className="w-full bg-slate-800 rounded-2xl border border-slate-700 p-8 flex flex-col justify-center items-center text-center gap-4 py-16 shadow-xl">
              <Compass className="w-16 h-16 text-slate-500 animate-bounce" />
              <h3 className="text-xl font-bold text-slate-200">Out of Travel Companion Recommendations</h3>
              <p className="text-slate-400 text-sm max-w-[280px]">
                No more travel companions found matches your search parameters.
              </p>
              <button
                onClick={() => navigate('/profile')}
                className="mt-2 text-indigo-400 hover:text-indigo-300 text-sm font-semibold underline"
              >
                Refine travel interests in your Profile &rarr;
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Grid Directory View */
        <div className="w-full">
          {matches.filter((_, idx) => idx >= currentIndex).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matches
                .filter((_, idx) => idx >= currentIndex)
                .map((profile) => (
                  <div
                    key={profile.id}
                    className="bg-slate-800 rounded-xl border border-slate-700/80 p-5 flex flex-col justify-between hover:border-slate-650 transition-all shadow-md"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          {profile.avatarUrl ? (
                            <img
                              src={profile.avatarUrl}
                              alt={profile.name}
                              className="w-12 h-12 rounded-full object-cover border border-indigo-500/50"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                              {profile.name ? profile.name[0].toUpperCase() : 'U'}
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold text-slate-100 flex items-center gap-1">
                              {profile.name}
                              {profile.age && <span className="text-slate-400 font-normal">, {profile.age}</span>}
                            </h4>
                            <p className="text-xs text-indigo-400 font-bold">{profile.compatibility}% Compatibility</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10 capitalize">
                          {profile.gender || 'Unknown'}
                        </span>
                      </div>

                      <p className="text-slate-300 text-xs italic mb-3 line-clamp-2">
                        "{profile.bio || 'Looking for great folks to explore destinations and split trip logs.'}"
                      </p>

                      <div className="space-y-2 mb-4">
                        {profile.travelStyle && profile.travelStyle.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {profile.travelStyle.map((s, idx) => (
                              <span
                                key={idx}
                                className="bg-indigo-500/10 text-indigo-400 text-[10px] font-semibold px-2 py-0.5 rounded capitalize"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                        {profile.wishlist && profile.wishlist.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {profile.wishlist.slice(0, 2).map((w, idx) => (
                              <span
                                key={idx}
                                className="bg-slate-700 text-slate-300 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1"
                              >
                                <MapPin className="w-2.5 h-2.5 text-rose-400" />
                                {w}
                              </span>
                            ))}
                            {profile.wishlist.length > 2 && (
                              <span className="text-[10px] text-slate-500 font-medium">+{profile.wishlist.length - 2} more</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleGridAction(profile, 'disliked')}
                        className="flex-1 bg-slate-700/50 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 py-1.5 rounded text-xs font-semibold border border-slate-650 transition-all"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => handleGridAction(profile, 'liked')}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1"
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                        Like
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-800 rounded-xl border border-slate-700 flex flex-col items-center gap-3">
              <AlertCircle className="w-12 h-12 text-slate-500" />
              <h3 className="text-lg font-bold text-slate-305">No matches found matching filter</h3>
              <button
                onClick={handleClear}
                className="mt-2 text-indigo-400 hover:underline text-sm font-semibold"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Match Alert Overlay Modal */}
      {matchedUser && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 transition-all animate-fadeIn">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 max-w-sm w-full text-center relative overflow-hidden shadow-2xl flex flex-col items-center">
            {/* Sparkle background effects */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-pink-500 to-indigo-500 animate-pulse"></div>

            <div className="bg-emerald-500 text-white rounded-full p-3 mb-4 animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-black text-slate-100 tracking-tight mb-2">🎉 It's a Travel Match!</h3>
            <p className="text-slate-300 text-sm mb-6 leading-relaxed">
              You and <span className="text-indigo-400 font-bold">{matchedUser.name}</span> are compatible travel companions. Let's plan!
            </p>

            <div className="flex gap-4 items-center justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white text-lg font-bold">
                You
              </div>
              <div className="text-2xl font-black text-pink-500 animate-pulse">&hearts;</div>
              {matchedUser.avatarUrl ? (
                <img
                  src={matchedUser.avatarUrl}
                  alt={matchedUser.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white text-lg font-bold">
                  {matchedUser.name ? matchedUser.name[0].toUpperCase() : 'U'}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 w-full">
              <button
                onClick={() => {
                  setMatchedUser(null);
                  navigate('/plan-trip');
                }}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all"
              >
                Plan a Joint Trip
              </button>
              <button
                onClick={() => setMatchedUser(null)}
                className="w-full bg-slate-700 hover:bg-slate-650 text-slate-300 py-2.5 rounded-lg text-sm font-semibold transition-all border border-slate-600/80"
              >
                Continue Finding Matches
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TravelMatch;
