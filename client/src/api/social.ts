import { apiClient } from './apiClient';

export interface CommentUser {
    id: string;
    name: string;
    avatarUrl?: string;
}

export interface PostComment {
    id: string;
    userId: CommentUser;
    text: string;
    createdAt: string;
}

export interface SocialPost {
    id: string;
    creatorId: {
        id: string;
        name: string;
        email: string;
        avatarUrl?: string;
    };
    content: string;
    mediaUrl?: string;
    likes: string[]; // List of user IDs
    comments: PostComment[];
    createdAt: string;
}

export interface FeedResponse {
    success: boolean;
    posts: SocialPost[];
}

export interface CreatePostResponse {
    success: boolean;
    post: SocialPost;
}

export interface LikeToggleResponse {
    success: boolean;
    liked: boolean;
    likesCount: number;
}

export interface CommentResponse {
    success: boolean;
    comments: PostComment[];
}

export const socialApi = {
    getPosts: () =>
        apiClient.get<FeedResponse>('/social/posts'),

    createPost: (content: string, mediaUrl?: string) =>
        apiClient.post<CreatePostResponse>('/social/posts', { content, mediaUrl }),

    likePostToggle: (postId: string) =>
        apiClient.post<LikeToggleResponse>(`/social/posts/${postId}/like`),

    addComment: (postId: string, text: string) =>
        apiClient.post<CommentResponse>(`/social/posts/${postId}/comment`, { text }),
};
