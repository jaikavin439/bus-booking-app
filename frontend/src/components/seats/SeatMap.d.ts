import type { Seat } from "../../types";
declare function Seat({ seat, onClick, isMine }: {
    seat: Seat;
    onClick: () => void;
    isMine: boolean;
}): import("react").JSX.Element;
export declare function SeatMap({ seats, deck, onToggle, myLockId }: {
    seats: Seat[];
    deck: "LOWER" | "UPPER";
    onToggle: (seat: Seat) => void;
    myLockId: string;
}): import("react").JSX.Element;
export declare function SeatLegend(): import("react").JSX.Element;
export {};
//# sourceMappingURL=SeatMap.d.ts.map