import { Request, Response, NextFunction } from 'express';
import { Expense } from '../models/Expense';
import { Trip } from '../models/Trip';
import { AppError } from '../middleware/error';
import mongoose from 'mongoose';

// Emit Socket Helper
const emitExpenseUpdate = (req: any, tripId: string, event: string, payload: any) => {
    if (req.io) {
        req.io.to(`trip_${tripId}`).emit(event, payload);
    }
};

export const addExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id: tripId } = req.params;
        const { amount, description, currency, splitDetails } = req.body;

        if (!mongoose.Types.ObjectId.isValid(tripId)) {
            return next(new AppError('Invalid trip ID', 400));
        }

        if (!amount || !description || !splitDetails || !Array.isArray(splitDetails)) {
            return next(new AppError('Missing required expense input parameters', 400));
        }

        const trip = await Trip.findById(tripId);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        // Verify current user is member
        const isMember = trip.members.some(m => m.userId.equals(req.user?.id));
        if (!isMember) {
            return next(new AppError('Only trip members can log costs', 403));
        }

        const newExpense = new Expense({
            tripId: new mongoose.Types.ObjectId(tripId),
            paidById: new mongoose.Types.ObjectId(req.user.id),
            amount: Number(amount),
            description,
            currency: currency || 'USD',
            splitDetails: splitDetails.map((item: any) => ({
                userId: new mongoose.Types.ObjectId(item.userId),
                share: Number(item.share),
            })),
        });

        const savedExpense = await newExpense.save();

        // Fetch populated expense details for frontend
        const populated = await Expense.findById(savedExpense.id)
            .populate('paidById', 'name email avatarUrl')
            .populate('splitDetails.userId', 'name email avatarUrl');

        emitExpenseUpdate(req, tripId, 'expense_added', populated);

        res.status(201).json({
            success: true,
            expense: populated,
        });
    } catch (error) {
        next(error);
    }
};

export const getExpenses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id: tripId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(tripId)) {
            return next(new AppError('Invalid trip ID', 400));
        }

        const trip = await Trip.findById(tripId);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        // Verify member
        const isMember = trip.members.some(m => m.userId.equals(req.user?.id));
        if (!isMember) {
            return next(new AppError('You are not authorized to view this trip costs', 403));
        }

        const expenses = await Expense.find({ tripId })
            .populate('paidById', 'name email avatarUrl')
            .populate('splitDetails.userId', 'name email avatarUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            expenses,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            return next(new AppError('Unauthorized access', 401));
        }

        const { id: tripId, expenseId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(tripId) || !mongoose.Types.ObjectId.isValid(expenseId)) {
            return next(new AppError('Invalid parameter IDs provided', 400));
        }

        const expense = await Expense.findById(expenseId);
        if (!expense) {
            return next(new AppError('Expense entry not found', 404));
        }

        const trip = await Trip.findById(tripId);
        if (!trip) {
            return next(new AppError('Trip not found', 404));
        }

        // Checking if current user is owner of the trip OR the one who paid the expense
        const isOwner = trip.creatorId.equals(req.user.id);
        const isPayer = expense.paidById.equals(req.user.id);

        if (!isOwner && !isPayer) {
            return next(new AppError('You are not authorized to delete this expense', 403));
        }

        await Expense.deleteOne({ _id: expenseId });
        emitExpenseUpdate(req, tripId, 'expense_deleted', { expenseId });

        res.status(200).json({
            success: true,
            message: 'Expense item deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
