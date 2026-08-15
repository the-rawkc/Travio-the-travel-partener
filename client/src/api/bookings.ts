import { apiClient } from './apiClient';

export interface BookingUser {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
}

export interface BookingRecord {
    id: string;
    userId: BookingUser;
    tripId: string;
    packageName: string;
    price: number;
    status: 'pending' | 'completed' | 'failed';
    paymentIntentId: string;
    createdAt: string;
}

export interface CheckoutSessionResponse {
    success: boolean;
    booking: {
        id: string;
        packageName: string;
        price: number;
        paymentIntentId: string;
        status: string;
    };
}

export interface ConfirmSessionResponse {
    success: boolean;
    booking: BookingRecord;
    status: 'completed' | 'failed';
}

export interface GetBookingsResponse {
    success: boolean;
    bookings: BookingRecord[];
}

export const bookingsApi = {
    createCheckoutSession: (tripId: string, packageName: string, price: number) =>
        apiClient.post<CheckoutSessionResponse>('/bookings/checkout', { tripId, packageName, price }),

    confirmCheckoutSession: (paymentIntentId: string, outcome: 'success' | 'failed') =>
        apiClient.post<ConfirmSessionResponse>('/bookings/confirm', { paymentIntentId, outcome }),

    getBookings: (tripId: string) =>
        apiClient.get<GetBookingsResponse>(`/bookings/trip/${tripId}`),
};
