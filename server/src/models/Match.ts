import { Schema, model, Document, Types } from 'mongoose';

export interface IMatchDocument extends Document {
    likerId: Types.ObjectId;
    likedId: Types.ObjectId;
    status: 'liked' | 'disliked';
    createdAt: Date;
    updatedAt: Date;
}

const MatchSchema = new Schema<IMatchDocument>(
    {
        likerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        likedId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        status: {
            type: String,
            enum: ['liked', 'disliked'],
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index to ensure uniqueness per swipe interaction
MatchSchema.index({ likerId: 1, likedId: 1 }, { unique: true });

export const Match = model<IMatchDocument>('Match', MatchSchema);
