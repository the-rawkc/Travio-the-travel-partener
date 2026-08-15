import { Schema, model, Document, Types } from 'mongoose';

export interface IExpenseDocument extends Document {
    tripId: Types.ObjectId;
    paidById: Types.ObjectId;
    amount: number;
    description: string;
    currency: string;
    splitDetails: {
        userId: Types.ObjectId;
        share: number;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const SplitDetailSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    share: {
        type: Number,
        required: true,
        min: 0,
        max: 1,
    },
}, { _id: false });

const ExpenseSchema = new Schema<IExpenseDocument>(
    {
        tripId: {
            type: Schema.Types.ObjectId,
            ref: 'Trip',
            required: [true, 'Trip reference is required'],
        },
        paidById: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Paying user reference is required'],
        },
        amount: {
            type: Number,
            required: [true, 'Expense amount is required'],
            min: [0, 'Amount must be at least 0'],
        },
        description: {
            type: String,
            required: [true, 'Expense description is required'],
            trim: true,
        },
        currency: {
            type: String,
            default: 'USD',
            trim: true,
        },
        splitDetails: {
            type: [SplitDetailSchema],
            required: true,
            validate: {
                validator: function (details: any[]) {
                    if (!details || details.length === 0) return false;
                    // Sum of shares should be approximately 1.0 (to account for floating point errors, e.g. 0.99 to 1.01)
                    const sum = details.reduce((acc, current) => acc + current.share, 0);
                    return Math.abs(sum - 1.0) < 0.05;
                },
                message: 'Sum of splits shares must equal 100% (1.0)',
            },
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

export const Expense = model<IExpenseDocument>('Expense', ExpenseSchema);
