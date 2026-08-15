import { User } from '../models/User';
import bcrypt from 'bcryptjs';

export const seedUsers = async () => {
    try {
        const count = await User.countDocuments();
        if (count === 0) {
            console.log('Seeding traveler profiles for matching development...');
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash('password123', salt);

            await User.create([
                {
                    name: 'Sarah Connor',
                    email: 'sarah@example.com',
                    passwordHash,
                    avatarUrl: '',
                    bio: 'Passionate solo backpacker. Eager to explore hidden trails and ancient ruins in Kyoto.',
                    gender: 'female',
                    age: 28,
                    languages: ['English', 'Japanese'],
                    travelStyle: ['backpacker', 'adventure'],
                    interests: ['hiking', 'photography', 'history'],
                    verified: true,
                    wishlist: ['Kyoto, Japan', 'Manali, India'],
                    travelHistory: ['Rome, Italy']
                },
                {
                    name: 'Ravi Kumar',
                    email: 'ravi@example.com',
                    passwordHash,
                    avatarUrl: '',
                    bio: 'Food lover and digital nomad. I travel to eat local cuisines and work from beach bars.',
                    gender: 'male',
                    age: 25,
                    languages: ['English', 'Hindi'],
                    travelStyle: ['budget', 'leisure'],
                    interests: ['foodie', 'nightlife', 'beaches'],
                    verified: true,
                    wishlist: ['Bali, Indonesia', 'Paris, France'],
                    travelHistory: ['Bangkok, Thailand']
                },
                {
                    name: 'Sophia Loren',
                    email: 'sophia@example.com',
                    passwordHash,
                    avatarUrl: '',
                    bio: 'Luxury explorer. I love sunset sailing, fine dining, and boutique hotels.',
                    gender: 'female',
                    age: 31,
                    languages: ['English', 'Italian', 'French'],
                    travelStyle: ['luxury', 'leisure'],
                    interests: ['museums', 'shopping', 'sailing'],
                    verified: true,
                    wishlist: ['Paris, France', 'Amalfi Coast, Italy'],
                    travelHistory: ['London, UK']
                },
                {
                    name: 'Alex Honnold',
                    email: 'alex@example.com',
                    passwordHash,
                    avatarUrl: '',
                    bio: 'Climber and adrenaline junkie. Always searching for the next summit.',
                    gender: 'male',
                    age: 34,
                    languages: ['English'],
                    travelStyle: ['adventure'],
                    interests: ['climbing', 'hiking', 'camping'],
                    verified: true,
                    wishlist: ['Yosemite, USA', 'El Chalten, Argentina'],
                    travelHistory: ['Chamonix, France']
                }
            ]);
            console.log('Seeding traveler profiles completed!');
        }
    } catch (err) {
        console.error('Failed to seed matching profiles:', err);
    }
};
