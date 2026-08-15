import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { usersApi } from '../api/users';
import {
    User as UserIcon,
    Calendar,
    Heart,
    Globe,
    Settings,
    X,
    Plus,
    Compass,
    ArrowLeft,
    Check,
    UserPlus,
    UserCheck
} from 'lucide-react';
import { User, Trip } from '../../../shared/types';
import { tripsApi } from '../api/trips';

const ProfilePage: React.FC = () => {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();

    const { user: currentUser, setAuth } = useAuthStore();
    const addToast = useNotificationStore((state) => state.addToast);
    const theme = useThemeStore((state) => state.theme);

    const [isOwnProfile, setIsOwnProfile] = useState(false);
    const [profileUser, setProfileUser] = useState<any>(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Edit Mode state
    const [isEditMode, setIsEditMode] = useState(false);
    const [editName, setEditName] = useState('');
    const [editBio, setEditBio] = useState('');
    const [editGender, setEditGender] = useState<any>('prefer-not-to-say');
    const [editAge, setEditAge] = useState<number | ''>('');
    const [editAvatarUrl, setEditAvatarUrl] = useState('');
    const [editCoverPhotoUrl, setEditCoverPhotoUrl] = useState('');
    const [editLanguages, setEditLanguages] = useState<string[]>([]);
    const [editTravelStyle, setEditTravelStyle] = useState<string[]>([]);
    const [editInterests, setEditInterests] = useState<string[]>([]);

    // Input states for Lists updates
    const [activeTab, setActiveTab] = useState<'history' | 'wishlist' | 'trips'>('trips');
    const [userTrips, setUserTrips] = useState<Trip[]>([]);
    const [newHistoryDest, setNewHistoryDest] = useState('');
    const [newWishlistDest, setNewWishlistDest] = useState('');

    // Default Available Configurations
    const availableLanguages = ['English', 'Spanish', 'French', 'Japanese', 'German', 'Hindi', 'Mandarin'];
    const availableStyles = ['budget', 'luxury', 'backpacker', 'adventure', 'leisure'];
    const availableInterests = ['Hiking', 'Foodie', 'Museums', 'Photography', 'Nightlife', 'Beaches', 'Culture'];

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const targetId = id || currentUser?.id;
            if (!targetId) {
                addToast('No profile ID found', 'error');
                navigate('/');
                return;
            }

            setIsOwnProfile(targetId === currentUser?.id);

            const response = await usersApi.getUserProfile(targetId);
            setProfileUser(response.user);

            // Check if current user is following this profile
            if (currentUser) {
                const isFollowMatched = response.user.followers.some(
                    (f: any) => f.id === currentUser.id || f === currentUser.id || (f && f._id === currentUser.id)
                );
                setIsFollowing(isFollowMatched);
            }

            // Initialize Edit values
            setEditName(response.user.name || '');
            setEditBio(response.user.bio || '');
            setEditGender(response.user.gender || 'prefer-not-to-say');
            setEditAge(response.user.age || '');
            setEditAvatarUrl(response.user.avatarUrl || '');
            setEditCoverPhotoUrl(response.user.coverPhotoUrl || '');
            setEditLanguages(response.user.languages || []);
            setEditTravelStyle(response.user.travelStyle || []);
            setEditInterests(response.user.interests || []);

            // Fetch trips and filter to those the profile user is part of
            try {
                const tripsRes = await tripsApi.getTrips();
                const matchedTrips = tripsRes.trips.filter((t: Trip) =>
                    t.members.some((m: any) => {
                        const mId = m.userId?._id || m.userId?.id || m.userId;
                        return mId === targetId;
                    })
                );
                setUserTrips(matchedTrips);
            } catch (tripsErr) {
                console.error('Failed to load user trips:', tripsErr);
            }
        } catch (e: any) {
            console.error(e);
            addToast(e.message || 'Failed to retrieve profile info', 'error');
            if (!id) navigate('/auth');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [id, currentUser?.id]);

    const handleFollowToggle = async () => {
        if (!profileUser) return;
        try {
            if (isFollowing) {
                await usersApi.unfollowUser(profileUser.id);
                setIsFollowing(false);
                addToast(`You unfollowed ${profileUser.name}`, 'info');
            } else {
                await usersApi.followUser(profileUser.id);
                setIsFollowing(true);
                addToast(`You followed ${profileUser.name}!`, 'success');
            }
            fetchProfile();
        } catch (e: any) {
            addToast(e.message || 'Follow operation failed', 'error');
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: Partial<User> = {
                name: editName,
                bio: editBio,
                gender: editGender,
                age: editAge ? Number(editAge) : undefined,
                avatarUrl: editAvatarUrl,
                coverPhotoUrl: editCoverPhotoUrl,
                languages: editLanguages,
                travelStyle: editTravelStyle as any[],
                interests: editInterests,
            };

            const response = await usersApi.updateProfile(payload);

            // Update local storage credentials context
            const currentToken = useAuthStore.getState().accessToken;
            if (currentToken) {
                setAuth(response.user, currentToken);
            }

            setProfileUser((prev: any) => ({ ...prev, ...response.user }));
            setIsEditMode(false);
            addToast('Profile updated successfully!', 'success');
        } catch (e: any) {
            addToast(e.message || 'Update failed', 'error');
        }
    };

    const handleAddHistory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newHistoryDest.trim()) return;

        try {
            const response = await usersApi.addTravelHistory(newHistoryDest);
            setProfileUser((prev: any) => ({
                ...prev,
                travelHistory: response.travelHistory
            }));
            setNewHistoryDest('');
            addToast('Added destination to history!', 'success');
        } catch (e: any) {
            addToast(e.message || 'Failed to add history entry', 'error');
        }
    };

    const handleToggleWishlist = async (dest: string) => {
        try {
            const response = await usersApi.toggleWishlist(dest);
            setProfileUser((prev: any) => ({
                ...prev,
                wishlist: response.wishlist
            }));
            addToast(response.message, 'success');
        } catch (e: any) {
            addToast(e.message || 'Failed to update wishlist', 'error');
        }
    };

    const handleAddWishlist = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newWishlistDest.trim()) return;

        try {
            const response = await usersApi.toggleWishlist(newWishlistDest);
            setProfileUser((prev: any) => ({
                ...prev,
                wishlist: response.wishlist
            }));
            setNewWishlistDest('');
            addToast('Added destination to wishlist!', 'success');
        } catch (e: any) {
            addToast(e.message || 'Failed to add wishlist entry', 'error');
        }
    };

    const toggleTag = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
        if (list.includes(item)) {
            setList(list.filter(x => x !== item));
        } else {
            setList([...list, item]);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                    <Compass className="h-10 w-10 text-blue-500 animate-spin-slow" />
                    <span className="text-sm text-slate-400">Loading profile data...</span>
                </div>
            </div>
        );
    }

    if (!profileUser) {
        return (
            <div className="min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center gap-4 text-center">
                <h2 className="text-2xl font-bold">Profile Not Found</h2>
                <p className="text-slate-400 max-w-sm">The user ID you've requested could not be located in our records.</p>
                <button onClick={() => navigate('/travel')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Back to Dashboard
                </button>
            </div>
        );
    }

    // Visual Fallback URLs
    const coverUrl = profileUser.coverPhotoUrl;

    return (
        <div className="pb-16">
            {/* Cover Banner */}
            {coverUrl ? (
                <div
                    className="h-40 sm:h-48 w-full bg-cover bg-center relative"
                    style={{ backgroundImage: `url(${coverUrl})` }}
                >
                    <div className="absolute inset-0 bg-slate-950/40"></div>
                    {id && (
                        <button
                            onClick={() => navigate(-1)}
                            className="absolute top-4 left-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-sm transition"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                    )}
                </div>
            ) : (
                <div className="h-40 sm:h-48 w-full bg-gradient-to-r from-slate-955 via-indigo-950/60 to-slate-955 border-b border-indigo-950/20 relative flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-mesh-dark opacity-20"></div>
                    {id && (
                        <button
                            onClick={() => navigate(-1)}
                            className="absolute top-4 left-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-sm transition"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                    )}
                </div>
            )}

            <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main User Card Column */}
                    <div className={`p-6 rounded-2xl shadow-xl border flex flex-col items-center text-center relative ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-205'
                        }`}>
                        {/* Avatar image / Initial circle */}
                        <div className="relative -mt-14 mb-4">
                            {profileUser.avatarUrl ? (
                                <img
                                    src={profileUser.avatarUrl}
                                    alt={profileUser.name}
                                    className="w-24 h-24 rounded-full border-4 border-slate-900 object-cover shadow-lg"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full border-4 border-slate-900 bg-blue-500 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
                                    {profileUser.name[0].toUpperCase()}
                                </div>
                            )}
                            {profileUser.verified && (
                                <span className="absolute bottom-1 right-1 bg-blue-600 border-2 border-slate-900 text-white p-1 rounded-full text-xs" title="Verified Account">
                                    <Check className="h-3 w-3 font-extrabold" />
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl font-bold">{profileUser.name}</h1>
                        <p className="text-sm text-slate-400 mt-1">{profileUser.email}</p>

                        {/* Followers / Following indicators */}
                        <div className="flex gap-6 mt-4 w-full justify-center text-sm border-y border-slate-700/20 py-3 my-4">
                            <div>
                                <span className="block font-bold text-lg">{profileUser.followers?.length || 0}</span>
                                <span className="text-xs text-slate-400">Followers</span>
                            </div>
                            <div className="h-10 w-px bg-slate-700/20"></div>
                            <div>
                                <span className="block font-bold text-lg">{profileUser.following?.length || 0}</span>
                                <span className="text-xs text-slate-400">Following</span>
                            </div>
                        </div>

                        {/* General Bio */}
                        {profileUser.bio ? (
                            <p className="text-sm leading-relaxed text-slate-400 my-2 px-2 italic">
                                "{profileUser.bio}"
                            </p>
                        ) : (
                            <p className="text-xs text-slate-500 italic my-2">No bio configured yet.</p>
                        )}

                        {/* Meta facts */}
                        <div className="flex flex-col gap-2 w-full mt-4 text-left text-sm text-slate-400 pl-2">
                            {profileUser.age && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-blue-500" />
                                    <span>Age: {profileUser.age} years old</span>
                                </div>
                            )}
                            {profileUser.gender && profileUser.gender !== 'prefer-not-to-say' && (
                                <div className="flex items-center gap-2">
                                    <UserIcon className="h-4 w-4 text-blue-500" />
                                    <span className="capitalize">Gender: {profileUser.gender}</span>
                                </div>
                            )}
                        </div>

                        {/* Action buttons (Edit Profile vs Follow/Unfollow) */}
                        <div className="w-full mt-6">
                            {isOwnProfile ? (
                                <button
                                    onClick={() => setIsEditMode(true)}
                                    className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700/40 text-slate-200 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition"
                                >
                                    <Settings className="h-4 w-4" />
                                    <span>Edit Profile</span>
                                </button>
                            ) : (
                                <button
                                    onClick={handleFollowToggle}
                                    className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition ${isFollowing
                                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/30'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                                        }`}
                                >
                                    {isFollowing ? (
                                        <>
                                            <UserCheck className="h-4 w-4" />
                                            <span>Following</span>
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="h-4 w-4" />
                                            <span>Follow</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Preferences and Visited Tabs Column */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        {/* Preferences box (Tags list) */}
                        <div className={`p-6 rounded-2xl shadow-lg border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                            }`}>
                            <h2 className="text-xl font-bold mb-4">Travel Identity</h2>

                            <div className="space-y-4">
                                {/* Languages */}
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Languages Spoken</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {profileUser.languages?.map((lang: string) => (
                                            <span key={lang} className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                {lang}
                                            </span>
                                        )) || <span className="text-xs text-slate-500">Not configured yet</span>}
                                    </div>
                                </div>

                                {/* Travel styles */}
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Travel Preferences</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {profileUser.travelStyle?.map((style: string) => (
                                            <span key={style} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 capitalize">
                                                {style}
                                            </span>
                                        )) || <span className="text-xs text-slate-500">Not configured yet</span>}
                                    </div>
                                </div>

                                {/* Interests */}
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Interests & Hobbies</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {profileUser.interests?.map((interest: string) => (
                                            <span key={interest} className="px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                                {interest}
                                            </span>
                                        )) || <span className="text-xs text-slate-500">Not configured yet</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Travel lists (Tabs details for History / Wishlist) */}
                        <div className={`p-6 rounded-2xl shadow-lg border flex-grow ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                            }`}>
                            <div className="flex border-b border-slate-700/20 mb-6 font-semibold select-none overflow-x-auto gap-2">
                                <button
                                    onClick={() => setActiveTab('trips')}
                                    className={`pb-3 pr-6 text-sm relative transition ${activeTab === 'trips' ? 'text-blue-500' : 'text-slate-400 hover:text-slate-200'
                                        }`}
                                >
                                    <span>Joined Groups ({userTrips.length})</span>
                                    {activeTab === 'trips' && <span className="absolute bottom-0 left-0 right-6 h-0.5 bg-blue-500"></span>}
                                </button>

                                <button
                                    onClick={() => setActiveTab('history')}
                                    className={`pb-3 px-6 text-sm relative transition ${activeTab === 'history' ? 'text-blue-500' : 'text-slate-400 hover:text-slate-200'
                                        }`}
                                >
                                    <span>Visited Countries ({profileUser.travelHistory?.length || 0})</span>
                                    {activeTab === 'history' && <span className="absolute bottom-0 left-6 right-6 h-0.5 bg-blue-500"></span>}
                                </button>

                                <button
                                    onClick={() => setActiveTab('wishlist')}
                                    className={`pb-3 px-6 text-sm relative transition ${activeTab === 'wishlist' ? 'text-blue-500' : 'text-slate-400 hover:text-slate-200'
                                        }`}
                                >
                                    <span>Wishlist Destinations ({profileUser.wishlist?.length || 0})</span>
                                    {activeTab === 'wishlist' && <span className="absolute bottom-0 left-6 right-6 h-0.5 bg-blue-500"></span>}
                                </button>
                            </div>

                            {/* Joined Groups Tab Content */}
                            {activeTab === 'trips' && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {userTrips.map((t) => {
                                            const activeMembersCount = t.members.filter((m: any) => m.role !== 'pending').length;
                                            return (
                                                <div
                                                    key={t.id}
                                                    onClick={() => navigate(`/travel-trip/${t.id}`)}
                                                    className={`p-4 rounded-xl border flex flex-col justify-between shadow-sm hover:shadow hover:scale-[1.01] transition-all cursor-pointer ${theme === 'dark' ? 'bg-slate-850 hover:bg-slate-800 border-slate-800' : 'bg-slate-50 hover:bg-slate-100 border-slate-205'
                                                        }`}
                                                >
                                                    <div>
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-400">
                                                            {t.destination}
                                                        </span>
                                                        <h4 className="font-bold text-base mt-2 text-slate-100">Trip to {t.destination}</h4>
                                                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description || 'No description added yet.'}</p>
                                                    </div>
                                                    <div className="mt-4 pt-3 border-t border-slate-700/20 flex justify-between items-center text-xs text-slate-500">
                                                        <span>{activeMembersCount} travelers</span>
                                                        <span>
                                                            {new Date(t.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {userTrips.length === 0 && (
                                            <div className="col-span-full text-center py-10 transition">
                                                <Compass className="w-8 h-8 mx-auto text-slate-600 mb-2 animate-pulse" />
                                                <p className="text-sm text-slate-500">No active trips or joined matching groups yet.</p>
                                                {isOwnProfile && (
                                                    <button
                                                        onClick={() => navigate('/plan-trip')}
                                                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                                                    >
                                                        Plan a New Trip
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Visited Tab Content */}
                            {activeTab === 'history' && (
                                <div className="space-y-4">
                                    {isOwnProfile && (
                                        <form onSubmit={handleAddHistory} className="flex gap-2 mb-4">
                                            <input
                                                type="text"
                                                placeholder="Add country you visited (e.g. Iceland)"
                                                value={newHistoryDest}
                                                onChange={(e) => setNewHistoryDest(e.target.value)}
                                                className={`text-sm px-3 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex-grow ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                                    }`}
                                            />
                                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 text-sm font-semibold transition">
                                                <Plus className="h-4 w-4" />
                                                <span>Add</span>
                                            </button>
                                        </form>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {profileUser.travelHistory?.map((dest: string) => (
                                            <div key={dest} className={`p-3 rounded-lg border flex items-center justify-between ${theme === 'dark' ? 'bg-slate-850 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                }`}>
                                                <div className="flex items-center gap-2">
                                                    <Globe className="h-4 w-4 text-emerald-400" />
                                                    <span className="text-sm font-medium">{dest}</span>
                                                </div>
                                            </div>
                                        ))}

                                        {(!profileUser.travelHistory || profileUser.travelHistory.length === 0) && (
                                            <div className="col-span-full text-center py-6 text-slate-500 text-xs italic">
                                                No locations added to visited list yet.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Wishlist Tab Content */}
                            {activeTab === 'wishlist' && (
                                <div className="space-y-4">
                                    {isOwnProfile && (
                                        <form onSubmit={handleAddWishlist} className="flex gap-2 mb-4">
                                            <input
                                                type="text"
                                                placeholder="Add destination path (e.g. Kyoto, Japan)"
                                                value={newWishlistDest}
                                                onChange={(e) => setNewWishlistDest(e.target.value)}
                                                className={`text-sm px-3 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex-grow ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                                    }`}
                                            />
                                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 text-sm font-semibold transition">
                                                <Plus className="h-4 w-4" />
                                                <span>Add</span>
                                            </button>
                                        </form>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {profileUser.wishlist?.map((dest: string) => (
                                            <div key={dest} className={`p-3 rounded-lg border flex items-center justify-between ${theme === 'dark' ? 'bg-slate-850 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                }`}>
                                                <div className="flex items-center gap-2">
                                                    <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                                                    <span className="text-sm font-medium">{dest}</span>
                                                </div>
                                                {isOwnProfile && (
                                                    <button
                                                        onClick={() => handleToggleWishlist(dest)}
                                                        className="p-1 rounded text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition"
                                                        title="Delete"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}

                                        {(!profileUser.wishlist || profileUser.wishlist.length === 0) && (
                                            <div className="col-span-full text-center py-6 text-slate-500 text-xs italic">
                                                No locations added to wishlist.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Sidebar Overlay Drawer */}
            {isEditMode && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
                    <div className={`w-full max-w-lg h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between border-l ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                        }`}>
                        <div>
                            <div className="flex justify-between items-center border-b border-slate-700/20 pb-4 mb-6">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Settings className="w-5 h-5 text-blue-500 animate-spin-slow" />
                                    <span>Edit Profile Details</span>
                                </h3>
                                <button onClick={() => setIsEditMode(false)} className="p-1 rounded hover:bg-slate-800 text-slate-400">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSaveProfile} className="space-y-4">
                                {/* Name */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Display Name</label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                            }`}
                                        required
                                    />
                                </div>

                                {/* Avatar Image Url */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Avatar Image URL</label>
                                    <input
                                        type="text"
                                        value={editAvatarUrl}
                                        onChange={(e) => setEditAvatarUrl(e.target.value)}
                                        placeholder="https://example.com/avatar.jpg"
                                        className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                            }`}
                                    />
                                </div>

                                {/* Cover Image Url */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Cover Banner URL</label>
                                    <input
                                        type="text"
                                        value={editCoverPhotoUrl}
                                        onChange={(e) => setEditCoverPhotoUrl(e.target.value)}
                                        placeholder="https://example.com/cover.jpg"
                                        className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                            }`}
                                    />
                                </div>

                                {/* Bio */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">About Me (Bio)</label>
                                    <textarea
                                        value={editBio}
                                        onChange={(e) => setEditBio(e.target.value)}
                                        rows={3}
                                        placeholder="Describe your travel styles and dream destinations..."
                                        className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                            }`}
                                    ></textarea>
                                </div>

                                {/* Row: Age / Gender */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Age</label>
                                        <input
                                            type="number"
                                            value={editAge}
                                            onChange={(e) => setEditAge(e.target.value ? Number(e.target.value) : '')}
                                            min={13}
                                            max={120}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                                }`}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Gender</label>
                                        <select
                                            value={editGender}
                                            onChange={(e) => setEditGender(e.target.value as any)}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${theme === 'dark' ? 'bg-slate-850 border-slate-750' : 'bg-slate-50 border-slate-200'
                                                }`}
                                        >
                                            <option value="prefer-not-to-say">Prefer Not To Say</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="non-binary">Non Binary</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Tag Selection Lists: Languages */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Languages Spoken</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {availableLanguages.map(lang => (
                                            <button
                                                key={lang}
                                                type="button"
                                                onClick={() => toggleTag(editLanguages, setEditLanguages, lang)}
                                                className={`text-xs px-2.5 py-1 rounded-md border font-medium transition ${editLanguages.includes(lang)
                                                    ? 'bg-emerald-500/20 border-emerald-500/35 text-emerald-400 font-semibold'
                                                    : 'bg-transparent border-slate-700/30 text-slate-400'
                                                    }`}
                                            >
                                                {lang}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Tag Selection Lists: Travel style */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Travel Preferences</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {availableStyles.map(st => (
                                            <button
                                                key={st}
                                                type="button"
                                                onClick={() => toggleTag(editTravelStyle, setEditTravelStyle, st)}
                                                className={`text-xs px-2.5 py-1 rounded-md border font-semibold capitalize transition ${editTravelStyle.includes(st)
                                                    ? 'bg-blue-500/20 border-blue-500/35 text-blue-400 font-bold'
                                                    : 'bg-transparent border-slate-700/30 text-slate-400'
                                                    }`}
                                            >
                                                {st}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Tag Selection Lists: Interests */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Interests & Hobbies</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {availableInterests.map(itr => (
                                            <button
                                                key={itr}
                                                type="button"
                                                onClick={() => toggleTag(editInterests, setEditInterests, itr)}
                                                className={`text-xs px-2.5 py-1 rounded-md border font-medium transition ${editInterests.includes(itr)
                                                    ? 'bg-indigo-500/20 border-indigo-500/35 text-indigo-400 font-semibold'
                                                    : 'bg-transparent border-slate-700/30 text-slate-400'
                                                    }`}
                                            >
                                                {itr}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Drawer actions button */}
                                <div className="flex gap-2 pt-4 border-t border-slate-700/20 mt-8 justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditMode(false)}
                                        className="px-4 py-2 border border-slate-700/30 rounded-lg text-sm text-slate-300 hover:bg-slate-800 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-lg transition animate-pulse-slow"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
