import { apiClient } from './apiClient';
import { Trip, Expense } from '../../../shared/types';

export interface TripResponse {
    success: boolean;
    trip: Trip;
    message?: string;
}

export interface TripsResponse {
    success: boolean;
    trips: Trip[];
}

export interface ExpenseResponse {
    success: boolean;
    expense: Expense;
}

export interface ExpensesResponse {
    success: boolean;
    expenses: Expense[];
}

export interface CreateTripParams {
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    maxMembers: number;
    description?: string;
    isPrivate: boolean;
}

export const tripsApi = {
    createTrip: (params: CreateTripParams) =>
        apiClient.post<TripResponse>('/trips', params),

    getTrips: () =>
        apiClient.get<TripsResponse>('/trips'),

    getTripById: (id: string) =>
        apiClient.get<TripResponse>(`/trips/${id}`),

    updateTrip: (id: string, params: Partial<Trip>) =>
        apiClient.put<TripResponse>(`/trips/${id}`, params),

    deleteTrip: (id: string) =>
        apiClient.delete<{ success: boolean; message: string }>(`/trips/${id}`),

    joinTrip: (id: string) =>
        apiClient.post<TripResponse>(`/trips/${id}/join`),

    // Activities sub-resources
    addActivity: (tripId: string, day: number, description: string, time?: string, estimatedCost?: number) =>
        apiClient.post<TripResponse>(`/trips/${tripId}/activities`, { day, description, time, estimatedCost }),

    updateActivity: (tripId: string, activityId: string, day?: number, description?: string, time?: string, estimatedCost?: number) =>
        apiClient.put<TripResponse>(`/trips/${tripId}/activities/${activityId}`, { day, description, time, estimatedCost }),

    deleteActivity: (tripId: string, activityId: string) =>
        apiClient.delete<TripResponse>(`/trips/${tripId}/activities/${activityId}`),

    // Checklist sub-resources
    addChecklistItem: (tripId: string, title: string, assignedTo?: string) =>
        apiClient.post<TripResponse>(`/trips/${tripId}/checklist`, { title, assignedTo }),

    toggleChecklistItem: (tripId: string, itemId: string) =>
        apiClient.put<TripResponse>(`/trips/${tripId}/checklist/${itemId}`),

    deleteChecklistItem: (tripId: string, itemId: string) =>
        apiClient.delete<TripResponse>(`/trips/${tripId}/checklist/${itemId}`),

    // Expenses sub-resources
    addExpense: (tripId: string, amount: number, description: string, currency: string, splitDetails: { userId: string; share: number }[]) =>
        apiClient.post<ExpenseResponse>(`/trips/${tripId}/expenses`, { amount, description, currency, splitDetails }),

    getExpenses: (tripId: string) =>
        apiClient.get<ExpensesResponse>(`/trips/${tripId}/expenses`),

    deleteExpense: (tripId: string, expenseId: string) =>
        apiClient.delete<{ success: boolean; message: string }>(`/trips/${tripId}/expenses/${expenseId}`),

    // Member management
    manageMember: (tripId: string, params: { userId: string; action: 'update' | 'dismiss'; role?: string }) =>
        apiClient.put<TripResponse>(`/trips/${tripId}/members`, params),
};
