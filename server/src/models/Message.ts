import { Schema, model, Document, Types } from 'mongoose';

export interface IMessageDocument extends Document {
    roomId: Types.ObjectId;
    senderId: Types.ObjectId;
    content: string;
    messageType: 'text' | 'image' | 'voice';
    mediaUrl?: string;
    readBy: Array<{
        userId: Types.ObjectId;
        readAt: Date;
    }>;
    createdAt: Date;
    updatedAt: Date;
}

const MessageSchema = new Schema<IMessageDocument>(
    {
        roomId: {
            type: Schema.Types.ObjectId,
            ref: 'ChatRoom',
            required: true,
        },
        senderId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        messageType: {
            type: String,
            enum: ['text', 'image', 'voice'],
            default: 'text',
        },
        mediaUrl: {
            type: String,
            default: '',
        },
        readBy: [
            {
                userId: {
                    type: Schema.Types.ObjectId,
                    ref: 'User',
                },
                readAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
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

export const Message = model<IMessageDocument>('Message', MessageSchema);
