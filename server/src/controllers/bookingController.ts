import { Request, Response, NextFunction } from 'express';
import { Booking } from '../models/Booking';
import { Trip } from '../models/Trip';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

// Initialize a simulated checkout session
export const createCheckoutSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { tripId, packageName, price } = req.body;

        if (!tripId || !packageName || price === undefined) {
            return next(new AppError('Missing trip, package title or price details', 400));
        }

        if (!mongoose.Types.ObjectId.isValid(tripId)) {
            return next(new AppError('Invalid trip target id', 400));
        }

        const trip = await Trip.findById(tripId);
        if (!trip) {
            return next(new AppError('Target trip planner not found', 404));
        }

        // Generate synthetic Stripe session ID and payment intent
        const paymentIntentId = 'pi_sim_' + Math.random().toString(36).substr(2, 9);

        const newBooking = new Booking({
            userId: new mongoose.Types.ObjectId(req.user.id),
            tripId: new mongoose.Types.ObjectId(tripId),
            packageName,
            price: Number(price),
            status: 'pending',
            paymentIntentId,
        });

        await newBooking.save();

        res.status(201).json({
            success: true,
            message: 'Simulated payment session initialized',
            booking: {
                id: newBooking.id,
                packageName: newBooking.packageName,
                price: newBooking.price,
                paymentIntentId: newBooking.paymentIntentId,
                status: newBooking.status,
            }
        });
    } catch (error) {
        next(error);
    }
};

// Confirm payment checkout process
export const confirmCheckoutSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { paymentIntentId, outcome } = req.body;

        if (!paymentIntentId) {
            return next(new AppError('Missing transaction payment identifier reference', 400));
        }

        const booking = await Booking.findOne({ paymentIntentId });
        if (!booking) {
            return next(new AppError('No booking matches this payment reference', 404));
        }

        if (outcome === 'success') {
            booking.status = 'completed';
        } else {
            booking.status = 'failed';
        }

        await booking.save();

        res.status(200).json({
            success: true,
            status: booking.status,
            booking,
        });
    } catch (error) {
        next(error);
    }
};

// Fetch all bookings for a trip
export const getBookingsByTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { tripId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(tripId)) {
            return next(new AppError('Invalid trip target id', 400));
        }

        const bookings = await Booking.find({ tripId, status: 'completed' })
            .populate('userId', 'name email avatarUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            bookings,
        });
    } catch (error) {
        next(error);
    }
};
