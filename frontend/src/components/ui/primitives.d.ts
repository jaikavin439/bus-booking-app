import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
export declare function Button({ variant, size, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
}): import("react").JSX.Element;
export declare function Input({ label, error, hint, className, ...props }: InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    error?: string;
    hint?: string;
}): import("react").JSX.Element;
export declare function Select({ label, error, className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & {
    label?: string;
    error?: string;
}): import("react").JSX.Element;
export declare function Card({ className, children }: {
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function Badge({ children, tone }: {
    children: ReactNode;
    tone?: "neutral" | "amber" | "green" | "red";
}): import("react").JSX.Element;
export declare function Spinner({ size }: {
    size?: number;
}): import("react").JSX.Element;
export declare function EmptyState({ icon, title, message, action }: {
    icon?: ReactNode;
    title: string;
    message: string;
    action?: ReactNode;
}): import("react").JSX.Element;
//# sourceMappingURL=primitives.d.ts.map