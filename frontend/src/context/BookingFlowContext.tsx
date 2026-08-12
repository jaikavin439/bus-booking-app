import { createContext, useContext, useState, type ReactNode } from "react";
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
  appliedCoupon: { coupon: Coupon; discount: number } | null;
  setAppliedCoupon: (c: { coupon: Coupon; discount: number } | null) => void;
  lockExpiresAt: number | null;
  setLockExpiresAt: (t: number | null) => void;
  reset: () => void;
}

const BookingFlowContext = createContext<BookingFlowState | null>(null);

export function BookingFlowProvider({ children }: { children: ReactNode }) {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [boardingPoint, setBoardingPoint] = useState("");
  const [droppingPoint, setDroppingPoint] = useState("");
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<{ coupon: Coupon; discount: number } | null>(null);
  const [lockExpiresAt, setLockExpiresAt] = useState<number | null>(null);

  function reset() {
    setSchedule(null);
    setSelectedSeats([]);
    setBoardingPoint("");
    setDroppingPoint("");
    setPassengers([]);
    setAppliedCoupon(null);
    setLockExpiresAt(null);
  }

  return (
    <BookingFlowContext.Provider
      value={{
        schedule, setSchedule,
        selectedSeats, setSelectedSeats,
        boardingPoint, setBoardingPoint,
        droppingPoint, setDroppingPoint,
        passengers, setPassengers,
        appliedCoupon, setAppliedCoupon,
        lockExpiresAt, setLockExpiresAt,
        reset,
      }}
    >
      {children}
    </BookingFlowContext.Provider>
  );
}

export function useBookingFlow() {
  const ctx = useContext(BookingFlowContext);
  if (!ctx) throw new Error("useBookingFlow must be used within BookingFlowProvider");
  return ctx;
}
