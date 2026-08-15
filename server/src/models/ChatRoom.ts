import { Schema, model, Document, Types } from 'mongoose';

export interface IChatRoomDocument extends Document {
    tripId?: Types.ObjectId;
    isGroup: boolean;
    participants: Types.ObjectId[];
    lastMessageAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const ChatRoomSchema = new Schema<IChatRoomDocument>(
    {
        tripId: {
            type: Schema.Types.ObjectId,
            ref: 'Trip',
            required: false,
        },
        isGroup: {
            type: Boolean,
            default: false,
        },
        participants: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        ],
        lastMessageAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id?.toString();
                return ret;
            }
        },
        toObject: {
            virtuals: true,
            transform: (doc, ret) => {
                ret.id = ret._id?.toString();
                return ret;
            }
        }
    }
);

export const ChatRoom = model<IChatRoomDocument>('ChatRoom', ChatRoomSchema);
