import type { User, Role, Schedule, Booking, Passenger, Coupon, PaymentMethod, Notification } from "../types";
export declare class ApiError extends Error {
    status: number;
    constructor(message: string, status?: number);
}
export declare function decodeToken(token: string | null): {
    sub: string;
    role: Role;
    exp: number;
} | null;
export declare function login(email: string, password: string): Promise<{
    user: any;
    token: string;
}>;
export declare function register(name: string, email: string, phone: string, password: string): Promise<{
    user: User;
    token: string;
}>;
export declare function requestPasswordReset(email: string): Promise<{
    message: string;
}>;
export declare function updateProfile(userId: string, patch: Partial<Pick<User, "name" | "phone">>): Promise<{
    user: any;
}>;
export declare function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{
    message: string;
}>;
export interface SearchParams {
    source: string;
    destination: string;
    date: string;
}
export declare function searchBuses({ source, destination, date }: SearchParams): Promise<Schedule[]>;
export declare function getSchedule(scheduleId: string): Promise<Schedule>;
export declare function getOperator(operatorId: string): any;
export declare function getRoute(routeId: string): any;
export declare function lockSeats(scheduleId: string, seatNumbers: string[], userId: string): Promise<{
    lockedUntil: number;
    seats: any;
}>;
export declare function releaseSeats(scheduleId: string, seatNumbers: string[], userId: string): Promise<{
    ok: boolean;
}>;
export declare function validateCoupon(code: string, amount: number): Promise<{
    coupon: Coupon;
    discount: number;
}>;
export declare function processPayment(_method: PaymentMethod, _amount: number): Promise<{
    success: boolean;
    paymentId: string;
}>;
export interface CreateBookingInput {
    userId: string;
    schedule: Schedule;
    boardingPoint: string;
    droppingPoint: string;
    seats: string[];
    passengers: Passenger[];
    baseFare: number;
    taxes: number;
    convenienceFee: number;
    discount: number;
    total: number;
    couponCode?: string;
    paymentMethod: PaymentMethod;
    paymentId: string;
}
export declare function createBooking(input: CreateBookingInput): Promise<Booking>;
export declare function getMyBookings(userId: string): Promise<Booking[]>;
export declare function getBooking(bookingId: string): Promise<Booking>;
export declare function previewRefund(booking: Booking): {
    percent: number;
    amount: number;
};
export declare function cancelBooking(bookingId: string): Promise<Booking>;
export declare function getNotifications(userId: string): Promise<Notification[]>;
export declare function markNotificationRead(id: string): Promise<{
    ok: boolean;
}>;
export declare function getAdminStats(): Promise<{
    totalUsers: number;
    totalBuses: number;
    totalBookings: number;
    todaysBookings: number;
    revenue: Booking;
    cancelled: number;
    dailyBookings: {
        date: string;
        count: number;
    }[];
    popularRoutes: {
        route: string;
        count: number;
    }[];
    revenueByMonth: {
        month: string;
        revenue: Booking;
    }[];
    cancellationRate: number;
}>;
export declare function getAllUsers(): Promise<any[]>;
export declare function setUserActive(userId: string, active: boolean): Promise<{
    user: any;
}>;
export declare function getAllBookingsAdmin(): Promise<any[]>;
export declare function getOperatorStats(operatorId: string): Promise<{
    todaysTrips: number;
    totalBookings: number;
    availableSeats: Schedule;
    revenue: Booking;
    schedules: any[];
    bookings: any[];
}>;
export declare function resetDatabase(): void;
//# sourceMappingURL=mockApi.d.ts.map