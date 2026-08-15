import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUserDocument extends Document {
    name: string;
    email: string;
    passwordHash: string;
    avatarUrl?: string;
    coverPhotoUrl?: string;
    bio?: string;
    gender?: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
    age?: number;
    languages: string[];
    travelStyle: ('budget' | 'luxury' | 'backpacker' | 'adventure' | 'leisure')[];
    interests: string[];
    verified: boolean;
    wishlist: string[];
    travelHistory: string[];
    followers: Types.ObjectId[];
    following: Types.ObjectId[];
    refreshTokenHash?: string;
    resetPasswordToken?: string;
    resetPasswordExpire?: Date;
    role: 'user' | 'admin';
    comparePassword(candidatePassword: string): Promise<boolean>;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please fill a valid email address'],
        },
        passwordHash: {
            type: String,
            required: [true, 'Password hash is required'],
            select: false,
        },
        avatarUrl: {
            type: String,
            default: '',
        },
        coverPhotoUrl: {
            type: String,
            default: '',
        },
        bio: {
            type: String,
            default: '',
        },
        gender: {
            type: String,
            enum: ['male', 'female', 'non-binary', 'prefer-not-to-say'],
            default: 'prefer-not-to-say',
        },
        age: {
            type: Number,
            min: [13, 'Must be at least 13 years of age'],
        },
        languages: {
            type: [String],
            default: [],
        },
        travelStyle: {
            type: [String],
            enum: ['budget', 'luxury', 'backpacker', 'adventure', 'leisure'],
            default: [],
        },
        interests: {
            type: [String],
            default: [],
        },
        verified: {
            type: Boolean,
            default: false,
        },
        wishlist: {
            type: [String],
            default: [],
        },
        travelHistory: {
            type: [String],
            default: [],
        },
        followers: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        following: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        refreshTokenHash: {
            type: String,
            select: false,
        },
        resetPasswordToken: {
            type: String,
        },
        resetPasswordExpire: {
            type: Date,
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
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

// Pre-save hashing logic (if password hash has been modified or created)
UserSchema.pre('save', async function (next) {
    const user = this as any;
    if (!user.isModified('passwordHash')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
        next();
    } catch (error: any) {
        next(error);
    }
});

// Compare password helper method
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = model<IUserDocument>('User', UserSchema);
