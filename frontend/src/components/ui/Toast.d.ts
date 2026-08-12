import { type ReactNode } from "react";
interface ToastItem {
    id: number;
    message: string;
    type: "success" | "error" | "info";
}
interface ToastCtx {
    show: (message: string, type?: ToastItem["type"]) => void;
}
export declare function ToastProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
export declare function useToast(): ToastCtx;
export {};
//# sourceMappingURL=Toast.d.ts.map