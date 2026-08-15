import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useNotificationStore } from '../store/useNotificationStore';
import {
    Heart,
    MessageCircle,
    Send,
    Image,
    Globe,
    Share2,
    TrendingUp,
    Smile,
    Clock
} from 'lucide-react';
import { socialApi, SocialPost } from '../api/social';

const BACKGROUND_PRESETS = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=60'
];

const SocialFeedPage: React.FC = () => {
    const currentUser = useAuthStore((state) => state.user);
    const addToast = useNotificationStore((state) => state.addToast);

    // States
    const [posts, setPosts] = useState<SocialPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [newPostContent, setNewPostContent] = useState('');
    const [selectedPresetImage, setSelectedPresetImage] = useState('');
    const [showImageSelector, setShowImageSelector] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Comments tracker by post id
    const [expandedComments, setExpandedComments] = useState<{ [postId: string]: boolean }>({});
    const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

    const fetchFeed = async () => {
        try {
            setLoading(true);
            const res = await socialApi.getPosts();
            setPosts(res.posts);
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to sync timeline feed', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeed();
    }, []);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await socialApi.createPost(newPostContent.trim(), selectedPresetImage);
            setPosts(prev => [res.post, ...prev]);
            setNewPostContent('');
            setSelectedPresetImage('');
            setShowImageSelector(false);
            addToast('Travel memory shared successfully!', 'success');
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to post memory', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLikeToggle = async (postId: string) => {
        try {
            await socialApi.likePostToggle(postId);

            setPosts(prev => prev.map(p => {
                if (p.id === postId) {
                    const alreadyLiked = p.likes.includes(currentUser?.id || '');
                    let newLikes = [...p.likes];

                    if (alreadyLiked) {
                        newLikes = newLikes.filter(id => id !== currentUser?.id);
                    } else if (currentUser?.id) {
                        newLikes.push(currentUser.id);
                    }

                    return { ...p, likes: newLikes };
                }
                return p;
            }));
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to toggle like', 'error');
        }
    };

    const toggleCommentsExpansion = (postId: string) => {
        setExpandedComments(prev => ({
            ...prev,
            [postId]: !prev[postId]
        }));
    };

    const handleCommentSubmit = async (e: React.FormEvent, postId: string) => {
        e.preventDefault();
        const text = commentInputs[postId] || '';
        if (!text.trim()) return;

        try {
            const res = await socialApi.addComment(postId, text.trim());

            // Update individual post comments in local state
            setPosts(prev => prev.map(p => {
                if (p.id === postId) {
                    return { ...p, comments: res.comments };
                }
                return p;
            }));

            // Flush comment input field
            setCommentInputs(prev => ({
                ...prev,
                [postId]: ''
            }));
        } catch (err: any) {
            console.error(err);
            addToast(err.message || 'Failed to save comment', 'error');
        }
    };

    const formatPostTime = (dateStr: string) => {
        const postDate = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - postDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hr ago`;
        return postDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div className="py-10 px-4 max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Middle column: Post Creator & Stream */}
            <div className="lg:col-span-2 space-y-6">

                {/* Create Post Card */}
                <div className="bg-slate-900 border border-slate-700/85 rounded-2xl p-5 shadow-xl">
                    <form onSubmit={handleCreatePost} className="space-y-4">
                        <div className="flex gap-3">
                            {currentUser?.avatarUrl ? (
                                <img
                                    src={currentUser.avatarUrl}
                                    alt={currentUser.name}
                                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                                    {currentUser?.name[0].toUpperCase()}
                                </div>
                            )}

                            <input
                                type="text"
                                placeholder={`What's on your mind, ${currentUser?.name.split(' ')[0]}? Seek a companion or share an update...`}
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                className="flex-grow bg-slate-850/80 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-500"
                            />
                        </div>

                        {selectedPresetImage && (
                            <div className="relative rounded-xl overflow-hidden max-h-[220px] aspect-video border border-slate-800 bg-slate-950 flex items-center justify-center">
                                <img src={selectedPresetImage} alt="Preset card preview" className="max-h-[220px] max-w-full object-contain" />
                                <button
                                    type="button"
                                    onClick={() => setSelectedPresetImage('')}
                                    className="absolute top-2 right-2 bg-slate-955/80 text-slate-300 hover:text-white rounded-full p-1.5 focus:outline-none"
                                >
                                    <Smile className="w-4 h-4 rotate-45" />
                                </button>
                            </div>
                        )}

                        {showImageSelector && (
                            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800 space-y-2">
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Select a travel preset card</p>
                                <div className="grid grid-cols-4 gap-2">
                                    {BACKGROUND_PRESETS.map((url, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => {
                                                setSelectedPresetImage(url);
                                                setShowImageSelector(false);
                                            }}
                                            className={`rounded-lg overflow-hidden border-2 aspect-video transition-transform hover:scale-105 ${selectedPresetImage === url ? 'border-indigo-500' : 'border-slate-800'
                                                }`}
                                        >
                                            <img src={url} className="w-full h-full object-cover" alt="Preset Option" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between items-center pt-2 border-t border-slate-800/80">
                            <button
                                type="button"
                                onClick={() => setShowImageSelector(prev => !prev)}
                                className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-1.5 rounded-lg hover:bg-indigo-500/10 transition-all"
                            >
                                <Image className="w-4 h-4" />
                                Add Image Preset
                            </button>

                            <button
                                type="submit"
                                disabled={!newPostContent.trim() || isSubmitting}
                                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold py-2 px-5 rounded-lg transition shadow-lg shadow-indigo-600/15 flex items-center gap-1"
                            >
                                <Send className="w-3.5 h-3.5" />
                                {isSubmitting ? 'Sharing...' : 'Share'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Post Feed stream */}
                {loading ? (
                    <div className="py-20 text-center flex flex-col justify-center items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                        <p className="text-xs text-slate-550">Syncing live club moments...</p>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 text-slate-500 space-y-2">
                        <Globe className="w-12 h-12 mx-auto opacity-30" />
                        <h3 className="text-sm font-bold text-slate-205">No moments shared yet</h3>
                        <p className="text-xs max-w-[260px] mx-auto leading-relaxed">
                            Create the first dynamic timeline card to coordinate excursions or share packing suggestions!
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {posts.map(post => {
                            const isLiked = post.likes.includes(currentUser?.id || '');
                            const expanded = expandedComments[post.id] || false;
                            const commentInputVal = commentInputs[post.id] || '';

                            return (
                                <div key={post.id} className="bg-slate-900 border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl space-y-4 p-5">

                                    {/* Post Header */}
                                    <div className="flex justify-between items-start">
                                        <div className="flex gap-3">
                                            {post.creatorId.avatarUrl ? (
                                                <img
                                                    src={post.creatorId.avatarUrl}
                                                    alt={post.creatorId.name}
                                                    className="w-10 h-10 rounded-full object-cover border border-slate-850"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                                                    {post.creatorId.name[0].toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-150">{post.creatorId.name}</h4>
                                                <div className="flex items-center gap-1 text-[10px] text-slate-450 mt-0.5">
                                                    <Clock className="w-3 h-3" />
                                                    <span>{formatPostTime(post.createdAt)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Post Content */}
                                    <p className="text-sm text-slate-205 leading-relaxed break-words whitespace-pre-line">
                                        {post.content}
                                    </p>

                                    {/* Optional Image */}
                                    {post.mediaUrl && (
                                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center max-h-[220px]">
                                            <img src={post.mediaUrl} className="max-h-[220px] max-w-full object-contain" alt="Timeline card layout" />
                                        </div>
                                    )}

                                    {/* Post Footer metrics & Actions */}
                                    <div className="flex justify-between items-center pt-3 border-t border-slate-850/65 text-slate-450 text-xs">
                                        <button
                                            onClick={() => handleLikeToggle(post.id)}
                                            className={`flex items-center gap-1.5 hover:text-rose-400 transition-colors ${isLiked ? 'text-rose-500 font-bold' : ''
                                                }`}
                                        >
                                            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                                            <span>{post.likes.length} Likes</span>
                                        </button>

                                        <button
                                            onClick={() => toggleCommentsExpansion(post.id)}
                                            className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors"
                                        >
                                            <MessageCircle className="w-4 h-4" />
                                            <span>{post.comments.length} Comments</span>
                                        </button>

                                        <button className="flex items-center gap-1.5 hover:text-slate-300 transition-colors">
                                            <Share2 className="w-4 h-4" />
                                            <span>Share</span>
                                        </button>
                                    </div>

                                    {/* Comments Drawer panel */}
                                    {expanded && (
                                        <div className="pt-4 border-t border-slate-850/80 space-y-4 bg-slate-950/20 -mx-5 -mb-5 p-5">

                                            {/* Comments feed */}
                                            {post.comments.length > 0 && (
                                                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                                                    {post.comments.map((comm) => (
                                                        <div key={comm.id} className="flex gap-2.5 items-start text-xs">
                                                            {comm.userId.avatarUrl ? (
                                                                <img
                                                                    src={comm.userId.avatarUrl}
                                                                    alt={comm.userId.name}
                                                                    className="w-7 h-7 rounded-full object-cover border border-slate-800 mt-0.5"
                                                                />
                                                            ) : (
                                                                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-white text-[10px] font-bold mt-0.5">
                                                                    {comm.userId.name[0].toUpperCase()}
                                                                </div>
                                                            )}
                                                            <div className="flex-grow bg-slate-900 border border-slate-800/80 px-3 py-2 rounded-xl">
                                                                <div className="flex justify-between items-baseline mb-0.5">
                                                                    <span className="font-bold text-slate-205">{comm.userId.name}</span>
                                                                    <span className="text-[9px] text-slate-500">{formatPostTime(comm.createdAt)}</span>
                                                                </div>
                                                                <p className="text-slate-350 leading-relaxed font-normal">{comm.text}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Comment Input */}
                                            <form
                                                onSubmit={(e) => handleCommentSubmit(e, post.id)}
                                                className="flex gap-2"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Write a comment..."
                                                    value={commentInputVal}
                                                    onChange={(e) => {
                                                        setCommentInputs(prev => ({
                                                            ...prev,
                                                            [post.id]: e.target.value
                                                        }));
                                                    }}
                                                    className="flex-grow bg-slate-900 border border-slate-805 rounded-xl px-3.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={!commentInputVal.trim()}
                                                    className="bg-indigo-650/20 text-indigo-405 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white p-2 rounded-xl transition"
                                                >
                                                    <Send className="w-3.5 h-3.5" />
                                                </button>
                                            </form>

                                        </div>
                                    )}

                                </div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* Right Column: Trending tags & Suggestions */}
            <div className="space-y-6">

                {/* Profile overview card */}
                <div className="bg-slate-900 border border-slate-750 rounded-2xl p-5 shadow-xl text-center space-y-4">
                    <div className="relative inline-block">
                        {currentUser?.avatarUrl ? (
                            <img
                                src={currentUser.avatarUrl}
                                alt={currentUser.name}
                                className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 mx-auto"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xl mx-auto shadow-md">
                                {currentUser?.name[0].toUpperCase()}
                            </div>
                        )}
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-100">{currentUser?.name}</h3>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{currentUser?.email}</p>
                    </div>
                    <div className="flex justify-around pt-3 border-t border-slate-800 text-xs text-slate-450">
                        <div>
                            <p className="font-bold text-slate-205">{posts.filter(p => p.creatorId.id === currentUser?.id).length}</p>
                            <p className="text-[10px]">My Posts</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-205">{(currentUser as any)?.followers?.length || 0}</p>
                            <p className="text-[10px]">Followers</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-205">{(currentUser as any)?.following?.length || 0}</p>
                            <p className="text-[10px]">Following</p>
                        </div>
                    </div>
                </div>

                {/* Trending Travel Guidelines */}
                <div className="bg-slate-900 border border-slate-750 rounded-2xl p-5 shadow-xl space-y-4">
                    <h4 className="text-xs font-bold text-slate-350 uppercase tracking-widest flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-indigo-400" />
                        Trending Hotspots
                    </h4>
                    <div className="space-y-3">
                        {[
                            { tag: '#KyotoAutumFest', travelers: '42 planned trips' },
                            { tag: '#SolangSolitaryValley', travelers: '30 planned trips' },
                            { tag: '#ParisSummerLouvre', travelers: '24 planned trips' }
                        ].map((tagObj, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs">
                                <span className="font-bold text-indigo-400 hover:underline cursor-pointer">{tagObj.tag}</span>
                                <span className="text-[10px] text-slate-450">{tagObj.travelers}</span>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

        </div>
    );
};

export default SocialFeedPage;
