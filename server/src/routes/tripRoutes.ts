import { Router } from 'express';
import {
    createTrip,
    getTrips,
    getTripById,
    updateTrip,
    deleteTrip,
    joinTrip,
    addActivity,
    updateActivity,
    deleteActivity,
    addChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    manageMember,
} from '../controllers/tripController';
import {
    addExpense,
    getExpenses,
    deleteExpense,
} from '../controllers/expenseController';
import { protect } from '../middleware/auth';

const router = Router();

// Protect all routes
router.use(protect);

// Trip Core REST Router
router.post('/', createTrip);
router.get('/', getTrips);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);
router.post('/:id/join', joinTrip);

// Activities Sub-routes
router.post('/:id/activities', addActivity);
router.put('/:id/activities/:activityId', updateActivity);
router.delete('/:id/activities/:activityId', deleteActivity);

// Checklist Sub-routes
router.post('/:id/checklist', addChecklistItem);
router.put('/:id/checklist/:itemId', toggleChecklistItem);
router.delete('/:id/checklist/:itemId', deleteChecklistItem);

// Member setting routes
router.put('/:id/members', manageMember);

// Expense Tracker routes
router.post('/:id/expenses', addExpense);
router.get('/:id/expenses', getExpenses);
router.delete('/:id/expenses/:expenseId', deleteExpense);

export default router;
