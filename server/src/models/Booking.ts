import { Schema, model, Document, Types } from 'mongoose';

export interface IBookingDocument extends Document {
    userId: Types.ObjectId;
    tripId: Types.ObjectId;
    packageName: string;
    price: number;
    status: 'pending' | 'completed' | 'failed';
    paymentIntentId: string;
    createdAt: Date;
    updatedAt: Date;
}

const BookingSchema = new Schema<IBookingDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
        },
        tripId: {
            type: Schema.Types.ObjectId,
            ref: 'Trip',
            required: [true, 'Trip reference is required'],
        },
        packageName: {
            type: String,
            required: [true, 'Premium Package Name is required'],
            trim: true,
        },
        price: {
            type: Number,
            required: [true, 'Package pricing is required'],
            min: [0, 'Price must be non-negative'],
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending',
        },
        paymentIntentId: {
            type: String,
            required: true,
            unique: true,
        },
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

export const Booking = model<IBookingDocument>('Booking', BookingSchema);
