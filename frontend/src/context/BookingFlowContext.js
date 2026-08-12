import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState } from "react";
const BookingFlowContext = createContext(null);
export function BookingFlowProvider({ children }) {
    const [schedule, setSchedule] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [boardingPoint, setBoardingPoint] = useState("");
    const [droppingPoint, setDroppingPoint] = useState("");
    const [passengers, setPassengers] = useState([]);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [lockExpiresAt, setLockExpiresAt] = useState(null);
    function reset() {
        setSchedule(null);
        setSelectedSeats([]);
        setBoardingPoint("");
        setDroppingPoint("");
        setPassengers([]);
        setAppliedCoupon(null);
        setLockExpiresAt(null);
    }
    return (_jsx(BookingFlowContext.Provider, { value: {
            schedule, setSchedule,
            selectedSeats, setSelectedSeats,
            boardingPoint, setBoardingPoint,
            droppingPoint, setDroppingPoint,
            passengers, setPassengers,
            appliedCoupon, setAppliedCoupon,
            lockExpiresAt, setLockExpiresAt,
            reset,
        }, children: children }));
}
export function useBookingFlow() {
    const ctx = useContext(BookingFlowContext);
    if (!ctx)
        throw new Error("useBookingFlow must be used within BookingFlowProvider");
    return ctx;
}
//# sourceMappingURL=BookingFlowContext.js.map