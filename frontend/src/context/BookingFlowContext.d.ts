import { type ReactNode } from "react";
import type { Schedule, Seat, Passenger, Coupon } from "../types";
interface BookingFlowState {
    schedule: Schedule | null;
    setSchedule: (s: Schedule | null) => void;
    selectedSeats: Seat[];
    setSelectedSeats: (s: Seat[]) => void;
    boardingPoint: string;
    setBoardingPoint: (v: string) => void;
    droppingPoint: string;
    setDroppingPoint: (v: string) => void;
    passengers: Passenger[];
    setPassengers: (p: Passenger[]) => void;
    appliedCoupon: {
        coupon: Coupon;
        discount: number;
    } | null;
    setAppliedCoupon: (c: {
        coupon: Coupon;
        discount: number;
    } | null) => void;
    lockExpiresAt: number | null;
    setLockExpiresAt: (t: number | null) => void;
    reset: () => void;
}
export declare function BookingFlowProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
export declare function useBookingFlow(): BookingFlowState;
export {};
//# sourceMappingURL=BookingFlowContext.d.ts.map