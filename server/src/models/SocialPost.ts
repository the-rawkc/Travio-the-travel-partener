import { Schema, model, Document, Types } from 'mongoose';

export interface IComment {
    userId: Types.ObjectId;
    text: string;
    createdAt: Date;
}

export interface ISocialPostDocument extends Document {
    creatorId: Types.ObjectId;
    content: string;
    mediaUrl?: string;
    likes: Types.ObjectId[];
    comments: IComment[];
    createdAt: Date;
    updatedAt: Date;
}

const CommentSchema = new Schema<IComment>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    text: {
        type: String,
        required: true,
        trim: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
}, {
    toJSON: {
        virtuals: true,
        transform: (doc, ret: any) => {
            ret.id = ret._id?.toString();
            return ret;
        }
    },
    toObject: {
        virtuals: true,
        transform: (doc, ret: any) => {
            ret.id = ret._id?.toString();
            return ret;
        }
    }
});

const SocialPostSchema = new Schema<ISocialPostDocument>(
    {
        creatorId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        content: {
            type: String,
            required: [true, 'Post content is required'],
            trim: true,
        },
        mediaUrl: {
            type: String,
            default: '',
        },
        likes: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        comments: [CommentSchema],
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret: any) => {
                ret.id = ret._id?.toString();
                return ret;
            }
        },
        toObject: {
            virtuals: true,
            transform: (doc, ret: any) => {
                ret.id = ret._id?.toString();
                return ret;
            }
        }
    }
);

export const SocialPost = model<ISocialPostDocument>('SocialPost', SocialPostSchema);
