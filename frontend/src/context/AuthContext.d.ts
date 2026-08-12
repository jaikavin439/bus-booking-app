import { type ReactNode } from "react";
import type { User } from "../types";
interface AuthState {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (name: string, email: string, phone: string, password: string) => Promise<User>;
    logout: () => void;
    refreshUser: (patch: Partial<User>) => void;
}
export declare function AuthProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
export declare function useAuth(): AuthState;
export {};
//# sourceMappingURL=AuthContext.d.ts.map