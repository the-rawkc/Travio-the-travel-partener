import React, { useState, useEffect } from 'react';
import { adminApi, AdminStatsResponse } from '../api/admin';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useNotificationStore } from '../store/useNotificationStore';
import {
    Users,
    Compass,
    Activity,
    CreditCard,
    DollarSign,
    ShieldAlert,
    ShieldCheck,
    RefreshCw,
    TrendingUp,
    ListFilter
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
    const { user, updateUser } = useAuthStore();
    const { theme } = useThemeStore();
    const addToast = useNotificationStore((state) => state.addToast);

    const [stats, setStats] = useState<AdminStatsResponse['stats'] | null>(null);
    const [recentTxns, setRecentTxns] = useState<AdminStatsResponse['recentTransactions']>([]);
    const [loading, setLoading] = useState(false);
    const [promoting, setPromoting] = useState(false);

    const isSupervisor = user?.role === 'admin';

    const loadStats = async () => {
        if (!isSupervisor) return;
        try {
            setLoading(true);
            const res = await adminApi.getStats();
            setStats(res.stats);
            setRecentTxns(res.recentTransactions);
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Error occurred querying admin metrics', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStats();
    }, [user?.role]);

    const handleSelfPromote = async () => {
        try {
            setPromoting(true);
            const res = await adminApi.promoteToAdmin();
            if (res.success) {
                // Update local auth store user role
                updateUser({ role: 'admin' });
                addToast('sandbox promotion successful! Admin access unlocked.', 'success');
            }
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed self-promotion helper', 'error');
        } finally {
            setPromoting(false);
        }
    };

    const handleSelfDemote = async () => {
        try {
            setPromoting(true);
            const res = await adminApi.demoteToUser();
            if (res.success) {
                updateUser({ role: 'user' });
                setStats(null);
                setRecentTxns([]);
                addToast('Sandbox demotion successful. Returned to regular voyager view.', 'success');
            }
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed self-demotion helper', 'error');
        } finally {
            setPromoting(false);
        }
    };

    if (!isSupervisor) {
        return (
            <div className="max-w-md mx-auto my-16 px-4">
                <div className={`p-6 rounded-2xl border text-center space-y-6 shadow-2xl transition ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-205 text-slate-800'
                    }`}>
                    <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto text-indigo-400">
                        <ShieldAlert className="w-8 h-8" />
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-xl font-bold">Admin Clearance Required</h2>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            This panel is reserved for cross-tenant production metrics & system oversight audits. Live sandbox testers can simulate access controls by self-promoting.
                        </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80">
                        <button
                            onClick={handleSelfPromote}
                            disabled={promoting}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs transition disabled:opacity-50 flex items-center justify-center gap-1.5"
                        >
                            {promoting ? (
                                <>
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                                    Toggling Role...
                                </>
                            ) : (
                                <>
                                    <ShieldCheck className="w-4 h-4" />
                                    Sandbox: Self-Promote to Admin
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/60 pb-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-indigo-400">
                        <ShieldCheck className="w-6.5 h-6.5" />
                        SuperAdmin Supervision Panel
                    </h1>
                    <p className="text-xs text-slate-450 mt-1">Cross-tenant platform telemetry, swipes registry, and simulated Stripe transactions.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={loadStats}
                        disabled={loading}
                        className="bg-slate-805 hover:bg-slate-800 border border-slate-700/50 text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        Refresh Logs
                    </button>
                    <button
                        onClick={handleSelfDemote}
                        disabled={promoting}
                        className="bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/20 text-rose-400 text-xs font-bold px-4 py-2 rounded-xl transition"
                    >
                        Demote to Traveler
                    </button>
                </div>
            </div>

            {/* Loading state placeholders */}
            {loading && !stats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="animate-pulse bg-slate-900 border border-slate-850 h-28 rounded-2xl w-full"></div>
                    ))}
                </div>
            ) : stats ? (
                <>
                    {/* KPI Widget Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Voyagers Registered</p>
                                <p className="text-2xl font-extrabold text-slate-100 mt-0.5">{stats.usersCount}</p>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                                <Compass className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Trips Planners</p>
                                <p className="text-2xl font-extrabold text-slate-100 mt-0.5">{stats.tripsCount}</p>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
                                <Activity className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-semibold">Swiping Volume</p>
                                <p className="text-2xl font-extrabold text-slate-100 mt-0.5">{stats.matchesCount}</p>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                                <CreditCard className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Premium Tickets</p>
                                <p className="text-2xl font-extrabold text-slate-100 mt-0.5">{stats.bookingsCount}</p>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
                            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Gross Revenue</p>
                                <p className="text-2xl font-extrabold text-slate-100 mt-0.5">${stats.revenue}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Style breakdowns */}
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl lg:col-span-1 space-y-4 shadow-xl">
                            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-indigo-400" />
                                Travel Style Aggregator
                            </h3>
                            <div className="space-y-4">
                                {Object.entries(stats.travelStyles).map(([style, count]) => {
                                    const percentage = stats.usersCount > 0 ? (count / stats.usersCount) * 100 : 0;
                                    return (
                                        <div key={style} className="space-y-1.5">
                                            <div className="flex justify-between text-xs font-semibold">
                                                <span className="capitalize text-slate-350">{style}</span>
                                                <span className="text-slate-400">{count} ({percentage.toFixed(0)}%)</span>
                                            </div>
                                            <div className="w-full bg-slate-950 rounded-full h-2">
                                                <div
                                                    className="bg-indigo-500 h-2 rounded-full transition-all duration-550"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Recent Transactions List */}
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl lg:col-span-2 space-y-4 shadow-xl">
                            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                                <ListFilter className="w-4 h-4 text-indigo-400" />
                                Stripe Checkout Ledger Transactions
                            </h3>
                            {recentTxns.length === 0 ? (
                                <div className="p-8 text-center text-slate-500 text-xs">
                                    No completed checkout transactions found. Try booking premium upgrades in trip dashboard upgrades tab!
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px] tracking-wider pb-2">
                                                <th className="pb-3">Excursion Item</th>
                                                <th className="pb-3">Billing Purchaser</th>
                                                <th className="pb-3">Destination</th>
                                                <th className="pb-3">Stripe Trans Ref</th>
                                                <th className="pb-3 text-right">Price</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800/60 pb-px">
                                            {recentTxns.map((txn) => (
                                                <tr key={txn.id} className="text-slate-300">
                                                    <td className="py-3 font-semibold text-slate-100">{txn.packageName}</td>
                                                    <td className="py-3">
                                                        <span className="font-bold text-slate-200 block">{txn.userId?.name || 'Visitor'}</span>
                                                        <span className="text-[10px] text-slate-550">{txn.userId?.email || 'N/A'}</span>
                                                    </td>
                                                    <td className="py-3 font-semibold text-slate-200">{txn.tripId?.destination || 'Deleted Trip'}</td>
                                                    <td className="py-3 font-mono text-[10px] text-indigo-400 select-all">{txn.paymentIntentId}</td>
                                                    <td className="py-3 text-right font-extrabold text-emerald-400">${txn.price}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default AdminDashboard;
