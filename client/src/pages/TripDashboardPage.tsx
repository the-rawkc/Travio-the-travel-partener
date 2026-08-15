import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import {
    Calendar,
    MapPin,
    Users,
    Plus,
    Trash2,
    CheckSquare,
    Square,
    Clock,
    Settings,
    X,
    CreditCard,
    Compass,
    AlertCircle,
    Sparkles,
    Check,
    Ticket,
    ShieldCheck
} from 'lucide-react';
import { tripsApi } from '../api/trips';
import { bookingsApi, BookingRecord } from '../api/bookings';
import { socket } from '../socket';
import { Trip, Expense } from '../../../shared/types';

const TripDashboardPage: React.FC = () => {
    const { id: tripId } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const addToast = useNotificationStore((state) => state.addToast);
    const theme = useThemeStore((state) => state.theme);
    const currentUser = useAuthStore((state) => state.user);

    // States
    const [trip, setTrip] = useState<Trip | null>(null);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [bookings, setBookings] = useState<BookingRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'itinerary' | 'checklist' | 'budget' | 'members' | 'upgrades'>('itinerary');

    // Checkout states
    const [selectedUpgrade, setSelectedUpgrade] = useState<{ packageName: string; price: number } | null>(null);
    const [checkoutStep, setCheckoutStep] = useState<'idle' | 'details' | 'submitting' | 'stripe' | 'success' | 'failed'>('idle');
    const [dummyCardNumber, setDummyCardNumber] = useState('4242 4242 4242 4242');
    const [dummyExpiry, setDummyExpiry] = useState('12/28');
    const [dummyCvc, setDummyCvc] = useState('123');
    const [dummyName, setDummyName] = useState(currentUser?.name || '');
    const [simulatedPI, setSimulatedPI] = useState('');

    // Modals
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // Form states - Activity
    const [actDay, setActDay] = useState('1');
    const [actTime, setActTime] = useState('');
    const [actDescription, setActDescription] = useState('');
    const [actCost, setActCost] = useState('0');

    // Form states - Expense
    const [expAmount, setExpAmount] = useState('');
    const [expDescription, setExpDescription] = useState('');
    const [expCurrency, setExpCurrency] = useState('USD');
    const [expenseSplits, setExpenseSplits] = useState<{ [userId: string]: boolean }>({});

    // Form states - Checklist
    const [chkTitle, setChkTitle] = useState('');
    const [chkAssignedTo, setChkAssignedTo] = useState('');

    // Trip Edit state
    const [editDest, setEditDest] = useState('');
    const [editDesc, setEditDesc] = useState('');
    const [editBudget, setEditBudget] = useState('');
    const [editMaxMembers, setEditMaxMembers] = useState('');
    const [editIsPrivate, setEditIsPrivate] = useState(false);

    // Fetch initial details
    const fetchTripDetails = async () => {
        if (!tripId) return;
        try {
            setLoading(true);
            const tripRes = await tripsApi.getTripById(tripId);
            setTrip(tripRes.trip);

            // Populate edit states
            setEditDest(tripRes.trip.destination);
            setEditDesc(tripRes.trip.description || '');
            setEditBudget(tripRes.trip.budget.toString());
            setEditMaxMembers(tripRes.trip.maxMembers.toString());
            setEditIsPrivate(tripRes.trip.isPrivate);

            // Select all members for custom splits by default
            const initialSplits: { [userId: string]: boolean } = {};
            tripRes.trip.members.forEach((m: any) => {
                const uId = m.userId?._id || m.userId?.id || m.userId;
                if (uId) {
                    initialSplits[uId] = true;
                }
            });
            setExpenseSplits(initialSplits);

            const expRes = await tripsApi.getExpenses(tripId);
            setExpenses(expRes.expenses);

            try {
                const bookRes = await bookingsApi.getBookings(tripId);
                setBookings(bookRes.bookings);
            } catch (err: any) {
                console.error('Failed to load checkouts:', err);
            }
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to retrieve trip statistics', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!tripId) return;
        fetchTripDetails();

        // Socket setups
        socket.connect();
        socket.emit('join_trip_room', tripId);

        // Live sync listeners
        socket.on('trip_updated', (updatedTrip: Trip) => {
            setTrip(updatedTrip);
        });

        socket.on('expense_added', (newExp: Expense) => {
            setExpenses(prev => [newExp, ...prev]);
        });

        socket.on('expense_deleted', ({ expenseId }) => {
            setExpenses(prev => prev.filter(e => e.id !== expenseId));
        });

        // Cleanup routines
        return () => {
            socket.emit('leave_trip_room', tripId);
            socket.disconnect();
            socket.off('trip_updated');
            socket.off('expense_added');
            socket.off('expense_deleted');
        };
    }, [tripId]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] gap-3">
                <Compass className="h-12 w-12 text-blue-500 animate-spin" />
                <p className="text-slate-400">Loading your travel dashboard details...</p>
            </div>
        );
    }

    if (!trip) {
        return (
            <div className="max-w-xl mx-auto py-16 px-4 text-center">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold">Trip not found</h2>
                <p className="text-slate-400 mt-2">The trip you are trying to view was removed or you are not authorized to view it.</p>
                <button
                    onClick={() => navigate('/join-trip')}
                    className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition"
                >
                    Discover Trips
                </button>
            </div>
        );
    }

    // Calculate day durations
    const startDay = new Date(trip.startDate);
    const endDay = new Date(trip.endDate);
    const diffTime = Math.abs(endDay.getTime() - startDay.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Expenses counters
    const totalSpend = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const budgetUtilization = Math.min(Math.round((totalSpend / trip.budget) * 100), 100);

    // Settings update trigger
    const handleUpdateTripSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const updated = await tripsApi.updateTrip(trip.id, {
                destination: editDest,
                description: editDesc,
                budget: Number(editBudget) || 0,
                maxMembers: Number(editMaxMembers) || 1,
                isPrivate: editIsPrivate,
            });
            setTrip(updated.trip);
            addToast('Travel properties updated successfully!', 'success');
            setIsSettingsOpen(false);
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to update travel controls', 'error');
        }
    };

    // Delete trip trigger
    const handleDeleteTrip = async () => {
        if (!window.confirm('Are you absolutely sure you want to delete this trip itinerary? All collaborative checklist items, chats and split records will be lost.')) return;
        try {
            await tripsApi.deleteTrip(trip.id);
            addToast('Trip itinerary deleted permanently', 'success');
            navigate('/travel');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to remove trip', 'error');
        }
    };

    // Add itinerary activity trigger
    const handleAddActivity = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const updated = await tripsApi.addActivity(
                trip.id,
                Number(actDay),
                actDescription,
                actTime,
                Number(actCost)
            );
            setTrip(updated.trip);
            setActDescription('');
            setActTime('');
            setActCost('0');
            setIsActivityModalOpen(false);
            addToast('Activity added to timeline!', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to append activity', 'error');
        }
    };

    // Delete activity trigger
    const handleDeleteActivity = async (activityId: string) => {
        try {
            const updated = await tripsApi.deleteActivity(trip.id, activityId);
            setTrip(updated.trip);
            addToast('Activity removed from timeline', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to delete activity', 'error');
        }
    };

    // Add checklist item trigger
    const handleAddChecklist = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chkTitle.trim()) return;
        try {
            const updated = await tripsApi.addChecklistItem(
                trip.id,
                chkTitle,
                chkAssignedTo || undefined
            );
            setTrip(updated.trip);
            setChkTitle('');
            setChkAssignedTo('');
            addToast('Checklist item inserted', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to insert item', 'error');
        }
    };

    // Toggle checklist checkbox completion status
    const handleToggleChecklist = async (itemId: string) => {
        try {
            const updated = await tripsApi.toggleChecklistItem(trip.id, itemId);
            setTrip(updated.trip);
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to toggle checklist status', 'error');
        }
    };

    // Delete checklist item
    const handleDeleteChecklist = async (itemId: string) => {
        try {
            const updated = await tripsApi.deleteChecklistItem(trip.id, itemId);
            setTrip(updated.trip);
            addToast('Item removed from packing list', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to delete packing item', 'error');
        }
    };

    // Add new Expense trigger
    const handleAddExpenseSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const amountNum = Number(expAmount);
        if (!amountNum || amountNum <= 0) {
            addToast('Please enter a valid cost amount', 'error');
            return;
        }

        // Filter which members are participating
        const selectedUserIds = Object.keys(expenseSplits).filter(uid => expenseSplits[uid]);
        if (selectedUserIds.length === 0) {
            addToast('Select at least one traveler to split this expense', 'error');
            return;
        }

        // Calculate equal share weights adding up to precisely 1.0
        const rawShare = 1.0 / selectedUserIds.length;
        const splitArr = selectedUserIds.map(uid => ({
            userId: uid,
            share: rawShare
        }));

        try {
            await tripsApi.addExpense(
                trip.id,
                amountNum,
                expDescription,
                expCurrency,
                splitArr
            );
            setExpAmount('');
            setExpDescription('');
            setIsExpenseModalOpen(false);
            addToast('Expense logged and splits computed successfully', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to register expense', 'error');
        }
    };

    // Delete mapped expense
    const handleDeleteExpense = async (expenseId: string) => {
        if (!window.confirm('Delete this expense item? This recalculates everyone\'s debts.')) return;
        try {
            await tripsApi.deleteExpense(trip.id, expenseId);
            addToast('Expense cleared', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to delete expense entry', 'error');
        }
    };

    // Member lists access controls
    const handleManageMemberAction = async (userId: string, action: 'update' | 'dismiss', role?: string) => {
        try {
            const updated = await tripsApi.manageMember(trip.id, {
                userId,
                action,
                role
            });
            setTrip(updated.trip);
            addToast(`Member status updated: ${action}`, 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to adjust member status controls', 'error');
        }
    };

    const handleInitiateUpgrade = (pkg: { packageName: string; price: number }) => {
        setSelectedUpgrade(pkg);
        setCheckoutStep('details');
        setDummyName(currentUser?.name || '');
    };

    const handleConfirmBilling = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!trip || !selectedUpgrade) return;
        setCheckoutStep('submitting');
        try {
            const res = await bookingsApi.createCheckoutSession(trip.id, selectedUpgrade.packageName, selectedUpgrade.price);
            setSimulatedPI(res.booking.paymentIntentId);
            setCheckoutStep('stripe');
        } catch (err: any) {
            console.error(err);
            setCheckoutStep('failed');
            addToast(err.message || 'Payment initiation error', 'error');
        }
    };

    const handleSimulatePaymentSuccess = async () => {
        if (!trip || !simulatedPI) return;
        setCheckoutStep('submitting');
        try {
            await bookingsApi.confirmCheckoutSession(simulatedPI, 'success');
            addToast('Upgrade unlocked successfully!', 'success');
            setCheckoutStep('success');

            const bookRes = await bookingsApi.getBookings(trip.id);
            setBookings(bookRes.bookings);
        } catch (err: any) {
            console.error(err);
            setCheckoutStep('failed');
            addToast(err.message || 'Failed to authorize booking transaction', 'error');
        }
    };

    const handleSimulatePaymentFailure = async () => {
        if (!trip || !simulatedPI) return;
        setCheckoutStep('submitting');
        try {
            await bookingsApi.confirmCheckoutSession(simulatedPI, 'failed');
            setCheckoutStep('failed');
            addToast('Booking transaction rejected', 'error');
        } catch (err: any) {
            console.error(err);
            setCheckoutStep('failed');
        }
    };

    const isCreatorOfTrip = currentUser?.id === trip.creatorId || (trip.creatorId as any)?._id === currentUser?.id;

    return (
        <div className="py-6 px-4 max-w-6xl mx-auto">
            {/* Header Info Box */}
            <div className={`p-6 sm:p-8 rounded-2xl border shadow-lg mb-6 flex flex-col md:flex-row justify-between items-start md:items-center relative bg-gradient-to-br ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                }`}>
                <div className="absolute top-0 right-0 p-4">
                    <button
                        onClick={() => setIsSettingsOpen(true)}
                        className="p-2 rounded-full hover:bg-slate-800/10 text-slate-400 hover:text-slate-200 transition"
                        title="Trip Settings"
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex flex-col gap-2">
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-semibold w-max flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {trip.destination}
                    </span>
                    <h1 className="text-3xl font-extrabold tracking-tight mt-1">Trip to {trip.destination}</h1>
                    <p className="text-sm text-slate-400 mt-0.5 leading-relaxed max-w-xl">
                        {trip.description || 'Set out to discover amazing destinations together! Invite your travel partners and organize daily activities.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            {new Date(trip.startDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} - {new Date(trip.endDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-emerald-500" />
                            {trip.members.filter(m => m.role !== 'pending').length} / {trip.maxMembers} Travelers
                        </span>
                    </div>
                </div>

                {/* Short Dashboard Stats */}
                <div className="w-full md:w-64 bg-slate-800/20 p-4 rounded-xl border border-slate-700/30 mt-6 md:mt-0 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                        <span>Budget Utilized</span>
                        <span className="font-semibold text-slate-200">${totalSpend} / ${trip.budget}</span>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2">
                        <div
                            className={`h-2 rounded-full transition-all duration-550 ${budgetUtilization > 90 ? 'bg-red-500' : budgetUtilization > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                                }`}
                            style={{ width: `${budgetUtilization}%` }}
                        ></div>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-2 text-right">
                        {budgetUtilization}% Limit Used
                    </span>
                </div>
            </div>

            {/* Tabs list selector */}
            <div className="flex overflow-x-auto gap-2 border-b border-slate-700/20 pb-px mb-6">
                <button
                    onClick={() => setActiveTab('itinerary')}
                    className={`pb-3 px-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'itinerary' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <Compass className="inline-block w-4 h-4 mr-1.5 align-text-bottom" />
                    Itinerary ({totalDays} Days)
                </button>
                <button
                    onClick={() => setActiveTab('checklist')}
                    className={`pb-3 px-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'checklist' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <CheckSquare className="inline-block w-4 h-4 mr-1.5 align-text-bottom" />
                    Packing / Checklist ({trip.checklist?.length || 0})
                </button>
                <button
                    onClick={() => setActiveTab('budget')}
                    className={`pb-3 px-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'budget' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <CreditCard className="inline-block w-4 h-4 mr-1.5 align-text-bottom" />
                    Budget splitting ({expenses.length})
                </button>
                <button
                    onClick={() => setActiveTab('members')}
                    className={`pb-3 px-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'members' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <Users className="inline-block w-4 h-4 mr-1.5 align-text-bottom" />
                    Travelers ({trip.members.length})
                </button>
                <button
                    onClick={() => setActiveTab('upgrades')}
                    className={`pb-3 px-4 text-sm font-semibold border-b-2 whitespace-nowrap whitespace-nowrap transition-colors ${activeTab === 'upgrades' ? 'border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <Sparkles className="inline-block w-4 h-4 mr-1.5 align-text-bottom text-indigo-400 animate-pulse" />
                    Premium Upgrades
                </button>
            </div>

            {/* Tab Panels */}
            <div>
                {activeTab === 'itinerary' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center sm:items-stretch">
                            <h2 className="text-xl font-bold">Planned Timeline Schedule</h2>
                            <button
                                onClick={() => setIsActivityModalOpen(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 transition"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add Activity
                            </button>
                        </div>

                        {/* List group by Day */}
                        <div className="space-y-6 border-l-2 border-slate-700/50 pl-5 ml-2 relative">
                            {Array.from({ length: totalDays }).map((_, idx) => {
                                const dayNum = idx + 1;
                                const acts = trip.activities.filter(a => a.day === dayNum);
                                const dayDate = new Date(startDay);
                                dayDate.setDate(startDay.getDate() + idx);

                                return (
                                    <div key={dayNum} className="relative group">
                                        <span className="absolute -left-[29px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 ring-4 ring-slate-900"></span>

                                        <div className="mb-2 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-extrabold text-blue-400">Day {dayNum}</h3>
                                                <span className="text-xs text-slate-400">
                                                    {dayDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>
                                        </div>

                                        {acts.length === 0 ? (
                                            <div className="p-4 rounded-xl border border-dashed border-slate-800 text-sm text-slate-500">
                                                No activities logged for Day {dayNum}. Get exploring!
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 gap-4">
                                                {acts.map((act) => (
                                                    <div
                                                        key={act.id}
                                                        className={`p-4 rounded-xl border flex justify-between items-start transition ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                                                            }`}
                                                    >
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1.5">
                                                                {act.time && (
                                                                    <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                                                                        <Clock className="w-3 h-3 text-slate-500" />
                                                                        {act.time}
                                                                    </span>
                                                                )}
                                                                {act.estimatedCost && act.estimatedCost > 0 ? (
                                                                    <span className="text-[11px] bg-emerald-500/10 text-emerald-400 font-semibold px-2 py-0.5 rounded">
                                                                        Estimated: ${act.estimatedCost}
                                                                    </span>
                                                                ) : null}
                                                            </div>
                                                            <p className="text-sm font-medium">{act.description}</p>
                                                        </div>

                                                        <button
                                                            onClick={() => act.id && handleDeleteActivity(act.id)}
                                                            className="p-1 rounded text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition"
                                                            title="Delete Activity"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeTab === 'checklist' && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold">Packing & Checklist</h2>

                        <form onSubmit={handleAddChecklist} className="flex gap-2 max-w-xl">
                            <input
                                type="text"
                                value={chkTitle}
                                onChange={(e) => setChkTitle(e.target.value)}
                                placeholder="Log packing item or pending task (e.g. Flight tickets purchased)..."
                                className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-800'
                                    }`}
                                required
                            />

                            <select
                                value={chkAssignedTo}
                                onChange={(e) => setChkAssignedTo(e.target.value)}
                                className={`px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs ${theme === 'dark' ? 'bg-slate-900 border-slate-850 text-slate-100' : 'bg-slate-50 border-slate-350 text-slate-800'
                                    }`}
                            >
                                <option value="">unassigned</option>
                                {trip.members
                                    .filter(m => m.role !== 'pending')
                                    .map((m: any) => {
                                        const uId = m.userId?._id || m.userId?.id || m.userId;
                                        const uName = m.userId?.name || 'Traveler';
                                        return (
                                            <option key={uId} value={uId}>{uName}</option>
                                        );
                                    })}
                            </select>

                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                            >
                                Add
                            </button>
                        </form>

                        <div className="max-w-2xl border border-slate-700/20 rounded-xl overflow-hidden">
                            {(!trip.checklist || trip.checklist.length === 0) ? (
                                <div className="p-8 text-center text-slate-500">
                                    No packing checklist items recorded yet. Create one above!
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-700/10">
                                    {trip.checklist.map((item) => {
                                        // Mongoose adds unique IDs automatically as strings
                                        const itemId = (item as any)._id || (item as any).id;
                                        const assignedUser = (item.assignedTo as any)?.name || 'Everyone';

                                        return (
                                            <div
                                                key={itemId}
                                                className={`p-4 flex items-center justify-between transition-colors ${item.isCompleted ? 'bg-slate-800/10' : ''
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => handleToggleChecklist(itemId)}
                                                        className="text-slate-400 hover:text-blue-400 transition"
                                                    >
                                                        {item.isCompleted ? (
                                                            <CheckSquare className="w-5 h-5 text-emerald-500" />
                                                        ) : (
                                                            <Square className="w-5 h-5" />
                                                        )}
                                                    </button>
                                                    <div>
                                                        <p className={`text-sm ${item.isCompleted ? 'line-through text-slate-500' : 'font-medium'}`}>
                                                            {item.title}
                                                        </p>
                                                        <span className="text-[10px] text-slate-500">Assigned: {assignedUser}</span>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => handleDeleteChecklist(itemId)}
                                                    className="p-1 text-slate-500 hover:text-red-400 transition"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'budget' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center sm:items-stretch">
                            <div>
                                <h2 className="text-xl font-bold">Split Bills & Expenses</h2>
                                <p className="text-xs text-slate-400">Total logged spends: ${totalSpend} out of ${trip.budget} budget.</p>
                            </div>
                            <button
                                onClick={() => setIsExpenseModalOpen(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 transition"
                            >
                                <Plus className="w-3.5 h-3.5" /> Log Expense
                            </button>
                        </div>

                        {/* Expenses List */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2 border border-slate-700/20 rounded-xl overflow-hidden">
                                {expenses.length === 0 ? (
                                    <div className="p-8 text-center text-slate-500">
                                        No logged expenses split details yet. Log one to keep track!
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-700/10">
                                        {expenses.map((exp) => {
                                            const payerName = (exp.paidById as any)?.name || 'Traveler';
                                            const payerAvatar = (exp.paidById as any)?.avatarUrl;

                                            return (
                                                <div
                                                    key={exp.id}
                                                    className={`p-4 flex gap-4 items-start ${theme === 'dark' ? 'bg-slate-900/40' : 'bg-white'
                                                        }`}
                                                >
                                                    {payerAvatar ? (
                                                        <img src={payerAvatar} className="w-8 h-8 rounded-full object-cover border border-slate-700" alt="Avatar" />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs">
                                                            {payerName[0]?.toUpperCase() || 'U'}
                                                        </div>
                                                    )}
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p className="text-sm font-semibold">{exp.description}</p>
                                                                <p className="text-[10px] text-slate-500">Paid by: {payerName}</p>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <span className="font-bold text-emerald-400">${exp.amount}</span>
                                                                {(currentUser?.id === (exp.paidById as any)?._id || currentUser?.id === (exp.paidById as any)?.id || isCreatorOfTrip) && (
                                                                    <button
                                                                        onClick={() => handleDeleteExpense(exp.id)}
                                                                        className="text-red-400/70 hover:text-red-400 transition"
                                                                    >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {/* Splits breakdown summary */}
                                                        <div className="mt-2 pt-2 border-t border-slate-750 flex flex-wrap gap-2">
                                                            {exp.splitDetails.map((split: any, sIdx: number) => {
                                                                const splitMemberName = split.userId?.name || 'Everyone';
                                                                return (
                                                                    <span key={sIdx} className="text-[9px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                                                                        {splitMemberName}: {Math.round(split.share * 100)}% (${(exp.amount * split.share).toFixed(2)})
                                                                    </span>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Debt overview calculations */}
                            <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                                }`}>
                                <h3 className="font-bold text-sm mb-4 border-b border-slate-700/20 pb-2">Debts Balance Sheets</h3>
                                <div className="space-y-4">
                                    {trip.members
                                        .filter(m => m.role !== 'pending')
                                        .map((m: any) => {
                                            const uId = m.userId?._id || m.userId?.id || m.userId;
                                            const uName = m.userId?.name || 'Traveler';

                                            // Calculating how much they paid in total
                                            const totalPaidByUser = expenses
                                                .filter(e => {
                                                    const pId = (e.paidById as any)?._id || (e.paidById as any)?.id || e.paidById;
                                                    return pId === uId;
                                                })
                                                .reduce((sum, e) => sum + e.amount, 0);

                                            // Calculating how much they owe in total
                                            const totalOwedByUser = expenses.reduce((sum, e) => {
                                                const split = e.splitDetails.find((s: any) => {
                                                    const sId = (s.userId as any)?._id || (s.userId as any)?.id || s.userId;
                                                    return sId === uId;
                                                });
                                                return sum + (split ? e.amount * split.share : 0);
                                            }, 0);

                                            const netBalance = totalPaidByUser - totalOwedByUser;

                                            return (
                                                <div key={uId} className="flex justify-between items-center text-xs">
                                                    <span>{uName}</span>
                                                    {netBalance > 0 ? (
                                                        <span className="text-emerald-400 font-semibold">Gets back +${netBalance.toFixed(2)}</span>
                                                    ) : netBalance < 0 ? (
                                                        <span className="text-red-400">Owes ${Math.abs(netBalance).toFixed(2)}</span>
                                                    ) : (
                                                        <span className="text-slate-500">Settled up</span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                </div>

                                {/* Suggested Settlement Paths */}
                                <div className="mt-6 pt-4 border-t border-dashed border-slate-700/40">
                                    <h4 className="font-bold text-xs text-indigo-400 uppercase tracking-wider mb-3">Optimal Settlement Plan</h4>
                                    {(() => {
                                        const activeMembers = trip.members.filter(m => m.role !== 'pending');
                                        const balances = activeMembers.map((m: any) => {
                                            const uId = m.userId?._id || m.userId?.id || m.userId;
                                            const uName = m.userId?.name || 'Traveler';

                                            const totalPaid = expenses
                                                .filter(e => {
                                                    const pId = (e.paidById as any)?._id || (e.paidById as any)?.id || e.paidById;
                                                    return pId === uId;
                                                })
                                                .reduce((sum, e) => sum + e.amount, 0);

                                            const totalOwed = expenses.reduce((sum, e) => {
                                                const split = e.splitDetails.find((s: any) => {
                                                    const sId = (s.userId as any)?._id || (s.userId as any)?.id || s.userId;
                                                    return sId === uId;
                                                });
                                                return sum + (split ? e.amount * split.share : 0);
                                            }, 0);

                                            return {
                                                userName: uName,
                                                net: totalPaid - totalOwed
                                            };
                                        });

                                        const debtors = balances
                                            .filter(b => b.net < -0.01)
                                            .map(b => ({ ...b, net: Math.abs(b.net) }));
                                        const creditors = balances
                                            .filter(b => b.net > 0.01);

                                        debtors.sort((a, b) => b.net - a.net);
                                        creditors.sort((a, b) => b.net - a.net);

                                        const steps: { from: string; to: string; amount: number }[] = [];
                                        let d = 0;
                                        let c = 0;

                                        while (d < debtors.length && c < creditors.length) {
                                            const debtor = debtors[d];
                                            const creditor = creditors[c];
                                            const amt = Math.min(debtor.net, creditor.net);

                                            if (amt > 0.01) {
                                                steps.push({
                                                    from: debtor.userName,
                                                    to: creditor.userName,
                                                    amount: amt
                                                });
                                            }

                                            debtor.net -= amt;
                                            creditor.net -= amt;

                                            if (debtor.net < 0.01) d++;
                                            if (creditor.net < 0.01) c++;
                                        }

                                        if (steps.length === 0) {
                                            return <p className="text-xs text-slate-500">All balances are completely settled!</p>;
                                        }

                                        return (
                                            <div className="space-y-2">
                                                {steps.map((step, idx) => (
                                                    <div key={idx} className="text-xs bg-slate-950/40 p-2 border border-slate-800 rounded flex items-center justify-between">
                                                        <span>
                                                            <span className="font-bold text-slate-205">{step.from}</span> pays <span className="font-bold text-slate-205">{step.to}</span>
                                                        </span>
                                                        <span className="font-bold text-indigo-400">${step.amount.toFixed(2)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'members' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Trip Travelers</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {trip.members.map((member: any) => {
                                const isUserPending = member.role === 'pending';
                                const userObj = member.userId;
                                const userIdVal = userObj?._id || userObj?.id || userObj;
                                const avatar = userObj?.avatarUrl;
                                const name = userObj?.name || 'Traveler';
                                const email = userObj?.email || '';

                                return (
                                    <div
                                        key={userIdVal}
                                        className={`p-4 rounded-xl border flex items-center justify-between ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {avatar ? (
                                                <img src={avatar} alt="Avatar" className="w-10 h-10 rounded-full border border-slate-700 object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-sm">
                                                    {name[0]?.toUpperCase() || 'U'}
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-semibold text-sm">{name}</p>
                                                <p className="text-xs text-slate-500">{email}</p>
                                                <span className={`text-[10px] px-2 py-0.5 rounded font-semibold w-max block mt-1 ${member.role === 'creator' ? 'bg-purple-500/10 text-purple-400' : isUserPending ? 'bg-amber-500/10 text-amber-505' : 'bg-blue-500/10 text-blue-400'
                                                    }`}>
                                                    {member.role.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>

                                        {isCreatorOfTrip && currentUser?.id !== userIdVal && (
                                            <div className="flex gap-2">
                                                {isUserPending ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleManageMemberAction(userIdVal, 'update', 'member')}
                                                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2 py-1 rounded transition"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleManageMemberAction(userIdVal, 'dismiss')}
                                                            className="bg-red-650 hover:bg-red-750 text-white text-xs font-semibold px-2 py-1 rounded transition"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        onClick={() => handleManageMemberAction(userIdVal, 'dismiss')}
                                                        className="text-red-400 hover:bg-red-500/10 text-xs font-semibold px-2 py-1 rounded transition"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeTab === 'upgrades' && (
                    <div className="space-y-6 animate-fadeIn">
                        <div>
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-indigo-400" />
                                Premium Upgrade Packages
                            </h2>
                            <p className="text-xs text-slate-400 mt-1">Unlock custom group options, VIP booking flights, and resort villa additions via Stripe Payments (Simulated).</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Packages Catalog */}
                            <div className="lg:col-span-2 space-y-4">
                                {[
                                    {
                                        packageName: 'Premium Flight Class Upgrade',
                                        description: 'Upgrade your air travel to Business/First class flights with lounge privileges.',
                                        price: 299,
                                        badge: 'Priority Excursion'
                                    },
                                    {
                                        packageName: 'Resort Beachfront Suite Upgrade',
                                        description: 'Trade standard boutique hotel rooms for king beachfront balconies & jacuzzi.',
                                        price: 499,
                                        badge: 'Luxury Comfort'
                                    },
                                    {
                                        packageName: 'Ultimate Adventure Gear Package',
                                        description: 'Premium rental kits, GoPro rentals, safety guides, and waterproof packs.',
                                        price: 89,
                                        badge: 'Explorer Pick'
                                    },
                                    {
                                        packageName: 'VIP All-Access Party Pass',
                                        description: 'Front-row privileges, skip-the-line entrance, complimentary club cocktails.',
                                        price: 129,
                                        badge: 'Nightlife Plus'
                                    }
                                ].map((pkg, idx) => {
                                    const isPurchased = bookings.some(b => b.packageName === pkg.packageName);

                                    return (
                                        <div
                                            key={idx}
                                            className={`p-5 rounded-xl border flex flex-col justify-between transition ${isPurchased
                                                    ? 'bg-emerald-950/20 border-emerald-500/40'
                                                    : 'bg-slate-900/60 border-slate-800'
                                                }`}
                                        >
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-start">
                                                    <span className="text-[10px] bg-indigo-500/20 text-indigo-400 font-bold px-2.5 py-1 rounded-full">
                                                        {pkg.badge}
                                                    </span>
                                                    <span className="font-bold text-lg text-slate-100">${pkg.price}</span>
                                                </div>
                                                <h4 className="font-bold text-sm text-slate-100">{pkg.packageName}</h4>
                                                <p className="text-xs text-slate-400 leading-relaxed">{pkg.description}</p>
                                            </div>

                                            <div className="mt-4 pt-4 border-t border-slate-800/80 flex justify-end">
                                                {isPurchased ? (
                                                    <span className="text-xs text-emerald-400 flex items-center gap-1 font-bold">
                                                        <ShieldCheck className="w-4 h-4" /> Active Upgrade
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleInitiateUpgrade(pkg)}
                                                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition flex items-center gap-1.5"
                                                    >
                                                        <Ticket className="w-3.5 h-3.5" /> Book Upgrade
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Active Purchases List */}
                            <div className="space-y-4">
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
                                    <h3 className="font-bold text-sm text-slate-200 mb-4 flex items-center gap-2">
                                        <Ticket className="w-4.5 h-4.5 text-indigo-400" />
                                        Upgrade Ledger
                                    </h3>
                                    {bookings.length === 0 ? (
                                        <div className="p-8 text-center text-slate-550 text-xs leading-relaxed border border-dashed border-slate-800 rounded-lg">
                                            No upgrades booked for this trip yet. Upgraded tickets are transparently logged here for everyone.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {bookings.map((b) => (
                                                <div key={b.id} className="p-3 bg-slate-950/40 border border-slate-800 rounded-lg flex items-center justify-between text-xs gap-2">
                                                    <div className="space-y-1 overflow-hidden">
                                                        <p className="font-bold text-slate-200 truncate">{b.packageName}</p>
                                                        <p className="text-[10px] text-slate-500 flex items-center gap-1 truncate">
                                                            <span>Booked by:</span>
                                                            <span className="text-slate-400 font-semibold truncate">{b.userId?.name || 'Traveler'}</span>
                                                        </p>
                                                        <p className="text-[9px] text-slate-600 font-mono select-all truncate">TXN: {b.paymentIntentId}</p>
                                                    </div>
                                                    <span className="font-bold text-emerald-400 text-sm whitespace-nowrap">${b.price}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL - Stripe simulated checkout */}
            {checkoutStep !== 'idle' && selectedUpgrade && (
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
                    <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl relative shadow-2xl space-y-6 text-slate-100">
                        {checkoutStep !== 'submitting' && (
                            <button
                                onClick={() => setCheckoutStep('idle')}
                                className="absolute top-4 right-4 text-slate-500 hover:text-slate-200"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}

                        <div className="text-center space-y-1">
                            <h3 className="text-lg font-bold flex items-center justify-center gap-2 text-indigo-400">
                                <CreditCard className="w-5 h-5" />
                                Travio Pay
                            </h3>
                            <p className="text-xs text-slate-400">Secure Stripe Simulation Checkout</p>
                        </div>

                        {checkoutStep === 'details' && (
                            <form onSubmit={handleConfirmBilling} className="space-y-4">
                                <div className="bg-slate-950/40 p-4 border border-slate-800 rounded-xl space-y-1.5">
                                    <div className="flex justify-between items-baseline text-xs text-slate-400">
                                        <span>Upgrade Item:</span>
                                        <span className="font-bold text-slate-200">{selectedUpgrade.packageName}</span>
                                    </div>
                                    <div className="flex justify-between items-baseline text-xs text-slate-400">
                                        <span>Trip Target:</span>
                                        <span className="font-bold text-slate-200">{trip?.destination}</span>
                                    </div>
                                    <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center">
                                        <span className="text-xs font-bold">Total Due:</span>
                                        <span className="text-lg font-extrabold text-indigo-400">${selectedUpgrade.price}.00</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Billing Name</label>
                                        <input
                                            type="text"
                                            value={dummyName}
                                            onChange={(e) => setDummyName(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-850 p-2 text-xs rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1 font-semibold">Simulated Credit Card</label>
                                        <input
                                            type="text"
                                            value={dummyCardNumber}
                                            onChange={(e) => setDummyCardNumber(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-850 p-2 text-xs rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Expiry</label>
                                            <input
                                                type="text"
                                                value={dummyExpiry}
                                                onChange={(e) => setDummyExpiry(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-850 p-2 text-xs rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">CVC</label>
                                            <input
                                                type="text"
                                                value={dummyCvc}
                                                onChange={(e) => setDummyCvc(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-850 p-2 text-xs rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs transition"
                                >
                                    Proceed to Simulated Gateway
                                </button>
                            </form>
                        )}

                        {checkoutStep === 'submitting' && (
                            <div className="py-12 text-center space-y-4">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
                                <p className="text-xs text-slate-400">Authorizing simulated Stripe secure session...</p>
                            </div>
                        )}

                        {checkoutStep === 'stripe' && (
                            <div className="space-y-4">
                                <div className="bg-slate-955 border border-indigo-500/20 p-5 rounded-2xl space-y-4 text-center">
                                    <div className="w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto text-indigo-400 animate-pulse">
                                        <CreditCard className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-slate-200">Stripe Payment Gateway</h4>
                                        <p className="text-[11px] text-slate-400 truncate">Payment Intent: <span className="font-mono text-slate-350 select-all">{simulatedPI}</span></p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={handleSimulatePaymentSuccess}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1"
                                    >
                                        <Check className="w-4 h-4" /> Force Success
                                    </button>
                                    <button
                                        onClick={handleSimulatePaymentFailure}
                                        className="bg-rose-650 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1"
                                    >
                                        <X className="w-4 h-4" /> Fail Charge
                                    </button>
                                </div>
                            </div>
                        )}

                        {checkoutStep === 'success' && (
                            <div className="py-6 text-center space-y-5">
                                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-slate-100">Charge Captured!</h4>
                                    <p className="text-xs text-slate-400 leading-relaxed px-4">Your premium excursion package ticket upgrade has been unlocked successfully.</p>
                                </div>
                                <button
                                    onClick={() => setCheckoutStep('idle')}
                                    className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold px-6 py-2 rounded-xl transition"
                                >
                                    Done
                                </button>
                            </div>
                        )}

                        {checkoutStep === 'failed' && (
                            <div className="py-6 text-center space-y-5">
                                <div className="w-12 h-12 bg-rose-500/10 text-rose-455 rounded-full flex items-center justify-center mx-auto border border-rose-500/20">
                                    <AlertCircle className="w-6 h-6" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-slate-100">Charge Declined</h4>
                                    <p className="text-xs text-slate-400 leading-relaxed px-4">The simulated session transaction was rejected. Select a retry or try another simulator flow option!</p>
                                </div>
                                <button
                                    onClick={() => setCheckoutStep('details')}
                                    className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold px-6 py-2 rounded-xl transition"
                                >
                                    Retry Checkout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MODAL - Add Activity */}
            {isActivityModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className={`w-full max-w-md p-6 rounded-xl border relative shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                        }`}>
                        <button
                            onClick={() => setIsActivityModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-500 hover:text-slate-200"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h3 className="text-lg font-bold mb-4">Add Day Activity</h3>
                        <form onSubmit={handleAddActivity} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Day Target</label>
                                <select
                                    value={actDay}
                                    onChange={(e) => setActDay(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                >
                                    {Array.from({ length: totalDays }).map((_, i) => (
                                        <option key={i + 1} value={i + 1}>Day {i + 1}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Time (optional)</label>
                                <input
                                    type="text"
                                    value={actTime}
                                    onChange={(e) => setActTime(e.target.value)}
                                    placeholder="e.g. 10:00 AM, Evening"
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Activity Description</label>
                                <textarea
                                    value={actDescription}
                                    onChange={(e) => setActDescription(e.target.value)}
                                    placeholder="Write activity plans details..."
                                    rows={3}
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Estimated Cost (USD)</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={actCost}
                                    onChange={(e) => setActCost(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition"
                            >
                                Log Activity
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL - Log Expense */}
            {isExpenseModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className={`w-full max-w-md p-6 rounded-xl border relative shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                        }`}>
                        <button
                            onClick={() => setIsExpenseModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-500 hover:text-slate-200"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h3 className="text-lg font-bold mb-4">Log Split Expense</h3>
                        <form onSubmit={handleAddExpenseSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Amount</label>
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={expAmount}
                                    onChange={(e) => setExpAmount(e.target.value)}
                                    placeholder="e.g. 75.00"
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Currency</label>
                                <select
                                    value={expCurrency}
                                    onChange={(e) => setExpCurrency(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none text-xs"
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Description</label>
                                <input
                                    type="text"
                                    value={expDescription}
                                    onChange={(e) => setExpDescription(e.target.value)}
                                    placeholder="e.g. Fuel, Pizza dinner, Group passes"
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Split details (Who is included?)</label>
                                <div className="space-y-2 mt-2 max-h-40 overflow-y-auto pr-1">
                                    {trip.members
                                        .filter(m => m.role !== 'pending')
                                        .map((m: any) => {
                                            const uId = m.userId?._id || m.userId?.id || m.userId;
                                            const uName = m.userId?.name || 'Traveler';

                                            return (
                                                <div key={uId} className="flex items-center justify-between text-xs">
                                                    <span>{uName}</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={expenseSplits[uId] || false}
                                                        onChange={(e) => setExpenseSplits(prev => ({
                                                            ...prev,
                                                            [uId]: e.target.checked
                                                        }))}
                                                        className="rounded text-blue-600 focus:ring-blue-500"
                                                    />
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition"
                            >
                                Log Split Expense
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL - Settings */}
            {isSettingsOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className={`w-full max-w-md p-6 rounded-xl border relative shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                        }`}>
                        <button
                            onClick={() => setIsSettingsOpen(false)}
                            className="absolute top-4 right-4 text-slate-500 hover:text-slate-200"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h3 className="text-lg font-bold mb-4">Trip Configuration settings</h3>
                        <form onSubmit={handleUpdateTripSettings} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Destination</label>
                                <input
                                    type="text"
                                    value={editDest}
                                    onChange={(e) => setEditDest(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1 text-slate-400">Trip description</label>
                                <textarea
                                    value={editDesc}
                                    onChange={(e) => setEditDesc(e.target.value)}
                                    rows={2}
                                    className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold mb-1 text-slate-400">Budget (USD)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={editBudget}
                                        onChange={(e) => setEditBudget(e.target.value)}
                                        className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1 text-slate-400">Max seats</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={editMaxMembers}
                                        onChange={(e) => setEditMaxMembers(e.target.value)}
                                        className="w-full bg-slate-800 border border-slate-700/60 p-2 rounded focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between py-2 border-t border-b border-slate-800 my-2">
                                <span className="text-xs font-semibold text-slate-400">Private Itinerary</span>
                                <input
                                    type="checkbox"
                                    checked={editIsPrivate}
                                    onChange={(e) => setEditIsPrivate(e.target.checked)}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded transition text-xs"
                                >
                                    Save Changes
                                </button>
                                {isCreatorOfTrip && (
                                    <button
                                        type="button"
                                        onClick={handleDeleteTrip}
                                        className="bg-red-600 hover:bg-red-750 text-white font-semibold py-2 px-3 rounded transition text-xs"
                                    >
                                        Delete Trip
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TripDashboardPage;
