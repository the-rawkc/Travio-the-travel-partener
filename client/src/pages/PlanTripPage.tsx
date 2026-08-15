import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { Calendar, MapPin, Compass, DollarSign, Users, ShieldAlert, AlignLeft } from 'lucide-react';
import { tripsApi } from '../api/trips';

const PlanTripPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefilled = location.state?.prefilledDestination || '';

  const [destination, setDestination] = useState(prefilled);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState<string>('500');
  const [maxMembers, setMaxMembers] = useState<string>('5');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addToast = useNotificationStore((state) => state.addToast);
  const theme = useThemeStore((state) => state.theme);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      addToast('Start date cannot be in the past!', 'error');
      return;
    }

    if (end < start) {
      addToast('End date must occur after start date!', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await tripsApi.createTrip({
        destination,
        startDate,
        endDate,
        budget: Number(budget) || 0,
        maxMembers: Number(maxMembers) || 1,
        description,
        isPrivate,
      });

      addToast('Your trip has been planned successfully!', 'success');
      // Redirect to the newly created trip dashboard page!
      navigate(`/travel-trip/${response.trip.id}`);
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'Failed to create trip planning record', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 px-4 max-w-2xl mx-auto">
      <div className={`p-8 rounded-2xl shadow-xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
        }`}>
        <div className="mb-6 text-center">
          <Compass className="h-10 w-10 text-blue-500 mx-auto mb-2 animate-spin-slow" />
          <h1 className="text-3xl font-bold">Plan Your Next Trip</h1>
          <p className="text-sm text-slate-400 mt-1">Configure your destination schedule below</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Destination */}
          <div>
            <label className="block text-sm font-semibold mb-1" htmlFor="destination">
              Where to?
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <MapPin className="h-4 w-4" />
              </span>
              <input
                id="destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                  }`}
                placeholder="Enter a destination (e.g. Kyoto, Japan)"
                required
              />
            </div>
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="startDate">
                Start Date
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Calendar className="h-4 w-4" />
                </span>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                    }`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="endDate">
                End Date
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Calendar className="h-4 w-4" />
                </span>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                    }`}
                  required
                />
              </div>
            </div>
          </div>

          {/* Budget and Max Members Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="budget">
                Trip Budget (USD)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <DollarSign className="h-4 w-4" />
                </span>
                <input
                  id="budget"
                  type="number"
                  min="0"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                    }`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="maxMembers">
                Max Member Seats
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Users className="h-4 w-4" />
                </span>
                <input
                  id="maxMembers"
                  type="number"
                  min="1"
                  value={maxMembers}
                  onChange={(e) => setMaxMembers(e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                    }`}
                  required
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold mb-1" htmlFor="description">
              Trip Description
            </label>
            <div className="relative">
              <span className="absolute top-2.5 left-0 pl-3 flex text-slate-500 pointer-events-none">
                <AlignLeft className="h-4 w-4" />
              </span>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                  }`}
                placeholder="Give a short summary of travel details, goals, or styles of members..."
              />
            </div>
          </div>

          {/* Privacy Toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-slate-700/20 bg-slate-800/10">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-sm font-semibold">Make Trip Private</p>
                <p className="text-xs text-slate-400">Only approved members can view itinerary dashboards</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-2.5 rounded-lg text-white font-semibold shadow-lg transition-all ${isSubmitting ? 'bg-blue-800 cursor-not-allowed text-slate-400' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/10'
              }`}
          >
            {isSubmitting ? 'Planning Trip...' : 'Plan Trip'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PlanTripPage;
