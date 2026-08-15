import express, { Express, Request, Response, NextFunction } from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import tripRoutes from './routes/tripRoutes';
import matchRoutes from './routes/matchRoutes';
import chatRoutes from './routes/chatRoutes';
import socialRoutes from './routes/socialRoutes';
import bookingRoutes from './routes/bookingRoutes';
import adminRoutes from './routes/adminRoutes';
import { errorHandler } from './middleware/error';
import { seedUsers } from './utils/seed';

// Load environment variables
dotenv.config();

const app: Express = express();
const server = http.createServer(app);

// Socket.IO Setup
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true,
    },
});

// Setup Socket.IO connection event
io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join_trip_room', (tripId) => {
        socket.join(`trip_${tripId}`);
        console.log(`Socket ${socket.id} joined room: trip_${tripId}`);
    });

    socket.on('leave_trip_room', (tripId) => {
        socket.leave(`trip_${tripId}`);
        console.log(`Socket ${socket.id} left room: trip_${tripId}`);
    });

    socket.on('join_chat_room', (roomId) => {
        socket.join(`room_${roomId}`);
        console.log(`Socket ${socket.id} joined room: room_${roomId}`);
    });

    socket.on('leave_chat_room', (roomId) => {
        socket.leave(`room_${roomId}`);
        console.log(`Socket ${socket.id} left room: room_${roomId}`);
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

// Pass IO instance to request context
app.use((req: any, res: Response, next: NextFunction) => {
    req.io = io;
    next();
});

// Standard Middlewares
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check & Root APIs
app.get('/', (req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', message: 'Welcome to Travio Backend API. Server is running!' });
});

app.get('/api/v1/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', message: 'Travio server is healthy' });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/trips', tripRoutes);
app.use('/api/v1/match', matchRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/social', socialRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/admin', adminRoutes);

// Global Error Handler
app.use(errorHandler);

// Database and Server initiation
const PORT = process.env.PORT || 5000;
let MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/travio';

async function startServer() {
    try {
        if (MONGODB_URI.includes('localhost') || MONGODB_URI.includes('127.0.0.1')) {
            console.log('Starting in-memory MongoDB Server...');
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create({
                instance: {
                    dbName: 'travio',
                }
            });
            const uri = mongoServer.getUri();
            console.log(`In-memory MongoDB Server started successfully at dynamic URI: ${uri}`);
            MONGODB_URI = uri;
        }
    } catch (e) {
        console.warn('Failed to start in-memory MongoDB Server, trying direct connection:', e);
    }

    mongoose.connect(MONGODB_URI)
        .then(async () => {
            console.log(`Connected to MongoDB database successfully`);
            await seedUsers();
            server.listen(PORT, () => {
                console.log(`Server is running in dev mode on http://localhost:${PORT}`);
            });
        })
        .catch((error) => {
            console.error('MongoDB database connection error:', error);
            process.exit(1);
        });
}

startServer();
