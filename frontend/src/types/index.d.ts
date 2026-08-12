export type Role = "CUSTOMER" | "OPERATOR" | "ADMIN";
export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: Role;
    avatarSeed: string;
    active: boolean;
    createdAt: string;
}
export type BusType = "AC Sleeper" | "Non-AC Sleeper" | "AC Seater" | "Non-AC Seater";
export type Amenity = "WiFi" | "Charging Point" | "Water Bottle" | "Blanket" | "Pillow" | "Reading Light" | "Emergency Exit" | "GPS Tracking";
export interface Operator {
    id: string;
    name: string;
    rating: number;
    totalTrips: number;
}
export interface BoardingPoint {
    id: string;
    name: string;
    time: string;
    landmark: string;
}
export interface Route {
    id: string;
    source: string;
    destination: string;
    distanceKm: number;
    durationMins: number;
    boardingPoints: BoardingPoint[];
    droppingPoints: BoardingPoint[];
}
export type SeatState = "AVAILABLE" | "SELECTED" | "BOOKED" | "LADIES" | "BLOCKED" | "LOCKED";
export type Deck = "LOWER" | "UPPER";
export interface Seat {
    id: string;
    number: string;
    deck: Deck;
    type: "seater" | "sleeper";
    state: SeatState;
    price: number;
    row: number;
    col: number;
    lockedUntil?: number;
    lockedBy?: string;
}
export interface Schedule {
    id: string;
    busId: string;
    operatorId: string;
    routeId: string;
    busName: string;
    busType: BusType;
    amenities: Amenity[];
    rating: number;
    reviewCount: number;
    photos: string[];
    departureTime: string;
    arrivalTime: string;
    durationMins: number;
    date: string;
    basePrice: number;
    availableSeats: number;
    totalSeats: number;
    seats: Seat[];
    cancellationPolicy: {
        hoursBefore: number;
        refundPercent: number;
    }[];
    reviews: Review[];
    singleMultiAxle: "Single Axle" | "Multi Axle";
}
export interface Review {
    id: string;
    author: string;
    rating: number;
    comment: string;
    date: string;
}
export interface Passenger {
    seatId: string;
    seatNumber: string;
    name: string;
    age: string;
    gender: "Male" | "Female" | "Other" | "";
    phone: string;
    email: string;
}
export interface Coupon {
    code: string;
    description: string;
    discountPercent: number;
    maxDiscount: number;
    minAmount: number;
    expiresAt: string;
}
export type BookingStatus = "UPCOMING" | "COMPLETED" | "CANCELLED";
export type PaymentMethod = "UPI" | "Credit Card" | "Debit Card" | "Net Banking" | "Wallet";
export interface Payment {
    id: string;
    method: PaymentMethod;
    status: "SUCCESS" | "FAILED" | "PROCESSING";
    amount: number;
    createdAt: string;
}
export interface Booking {
    id: string;
    userId: string;
    scheduleId: string;
    busName: string;
    busType: BusType;
    operatorName: string;
    source: string;
    destination: string;
    boardingPoint: string;
    droppingPoint: string;
    date: string;
    departureTime: string;
    arrivalTime: string;
    seats: string[];
    passengers: Passenger[];
    baseFare: number;
    taxes: number;
    convenienceFee: number;
    discount: number;
    total: number;
    couponCode?: string;
    status: BookingStatus;
    payment: Payment;
    createdAt: string;
    cancelledAt?: string;
    refundAmount?: number;
}
export interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: "BOOKING" | "PAYMENT" | "CANCELLATION" | "REMINDER" | "OFFER";
    read: boolean;
    createdAt: string;
}
export interface SearchFilters {
    departureSlots: string[];
    priceMin: number;
    priceMax: number;
    busTypes: BusType[];
    operators: string[];
    minRating: number;
    amenities: Amenity[];
    axle: string[];
}
export type SortKey = "price_asc" | "price_desc" | "departure_early" | "departure_late" | "rating" | "duration";
//# sourceMappingURL=index.d.ts.map