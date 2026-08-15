import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Search, Calendar, Users, SlidersHorizontal, ArrowRight, Lock, Eye } from 'lucide-react';
import { tripsApi } from '../api/trips';
import { Trip } from '../../../shared/types';

const JoinTripPage: React.FC = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const addToast = useNotificationStore((state) => state.addToast);
  const theme = useThemeStore((state) => state.theme);
  const currentUser = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const res = await tripsApi.getTrips();
      setTrips(res.trips);
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'Failed to fetch available trips', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleJoin = async (tripId: string, destination: string) => {
    try {
      const res = await tripsApi.joinTrip(tripId);
      addToast(res.message || 'Successfully submitted joining request!', 'success');
      // Update local state
      setTrips(prev => prev.map(t => t.id === tripId ? res.trip : t));
    } catch (err: any) {
      console.error(err);
      addToast(err.message || `Could not join trip to ${destination}`, 'error');
    }
  };

  const filteredTrips = trips.filter(trip =>
    trip.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (trip.description && trip.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="py-12 px-4 max-w-4xl mx-auto">
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-3xl font-extrabold tracking-tight">Discover Trips to Join</h1>
        <p className="text-slate-400 mt-1">Connect with trip creators and secure a spot in their itineraries</p>
      </div>

      {/* Search Input Bar */}
      <div className={`p-4 rounded-xl shadow-lg border mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between transition-colors duration-200 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
        <div className="relative w-full sm:max-w-lg">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search trips by destination or keywords..."
            className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
              }`}
          />
        </div>

        <button className="flex items-center gap-2 px-4 py-2 border border-slate-700/30 rounded-lg hover:bg-slate-800/30 text-sm font-medium transition duration-200">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <span>Filters</span>
        </button>
      </div>

      {/* Grid of Results */}
      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading trips list...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTrips.map((trip) => {
            const memberRecord = trip.members.find(m => m.userId === currentUser?.id);
            const isMember = memberRecord && (memberRecord.role === 'creator' || memberRecord.role === 'member');
            const isPending = memberRecord && memberRecord.role === 'pending';
            const memberCount = trip.members.filter(m => m.role !== 'pending').length;

            return (
              <div
                key={trip.id}
                className={`p-6 rounded-xl border flex flex-col justify-between shadow-md hover:shadow-xl hover:scale-[1.01] transition-all duration-300 ${theme === 'dark' ? 'bg-slate-900 border-slate-800/80 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                  }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400">
                      {trip.destination}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(trip.startDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold tracking-tight mb-2">Trip to {trip.destination}</h2>
                  <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                    {trip.description || 'No description provided.'}
                  </p>

                  <div className="flex items-center gap-3 mb-4">
                    {trip.isPrivate ? (
                      <span className="flex items-center gap-1 text-xs text-amber-500">
                        <Lock className="h-3 w-3" /> Private Trip
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-emerald-500">
                        <Eye className="h-3 w-3" /> Public Group
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-700/20 pt-4 mt-auto">
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Users className="h-4 w-4 text-slate-400" />
                    {memberCount} / {trip.maxMembers} members
                  </span>

                  {isMember ? (
                    <button
                      onClick={() => navigate(`/travel-trip/${trip.id}`)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1 transition"
                    >
                      <span>Dashboard</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ) : isPending ? (
                    <button
                      disabled
                      className="bg-amber-600/30 text-amber-400 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-not-allowed"
                    >
                      Pending Approval
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoin(trip.id, trip.destination)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition"
                    >
                      Join Group
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filteredTrips.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500">
              No travel groups found matching your search search entry.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JoinTripPage;
