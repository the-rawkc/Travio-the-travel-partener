import { Schema, model, Document, Types } from 'mongoose';

export interface ITripActivity {
    day: number;
    time?: string;
    description: string;
    estimatedCost?: number;
}

export interface IChecklistItem {
    title: string;
    isCompleted: boolean;
    assignedTo?: Types.ObjectId;
}

export interface ITripDocument extends Document {
    creatorId: Types.ObjectId;
    destination: string;
    startDate: Date;
    endDate: Date;
    budget: number;
    maxMembers: number;
    members: {
        userId: Types.ObjectId;
        role: 'creator' | 'member' | 'pending';
    }[];
    description?: string;
    isPrivate: boolean;
    activities: ITripActivity[];
    checklist: IChecklistItem[];
    createdAt: Date;
    updatedAt: Date;
}

const ActivitySchema = new Schema<ITripActivity>({
    day: {
        type: Number,
        required: [true, 'Activity day is required'],
    },
    time: {
        type: String,
    },
    description: {
        type: String,
        required: [true, 'Activity description is required'],
        trim: true,
    },
    estimatedCost: {
        type: Number,
        default: 0,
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

const ChecklistSchema = new Schema<IChecklistItem>({
    title: {
        type: String,
        required: [true, 'Checklist item title is required'],
        trim: true,
    },
    isCompleted: {
        type: Boolean,
        default: false,
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: 'User',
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

const TripSchema = new Schema<ITripDocument>(
    {
        creatorId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Creator reference is required'],
        },
        destination: {
            type: String,
            required: [true, 'Destination is required'],
            trim: true,
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        budget: {
            type: Number,
            required: [true, 'Estimated budget is required'],
            min: [0, 'Budget must be at least 0'],
        },
        maxMembers: {
            type: Number,
            required: [true, 'Max members limit is required'],
            min: [1, 'Must allow at least 1 traveler'],
        },
        members: [
            {
                userId: {
                    type: Schema.Types.ObjectId,
                    ref: 'User',
                    required: true,
                },
                role: {
                    type: String,
                    enum: ['creator', 'member', 'pending'],
                    default: 'pending',
                },
            },
        ],
        description: {
            type: String,
            default: '',
        },
        isPrivate: {
            type: Boolean,
            default: false,
        },
        activities: {
            type: [ActivitySchema],
            default: [],
        },
        checklist: {
            type: [ChecklistSchema],
            default: [],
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

export const Trip = model<ITripDocument>('Trip', TripSchema);
