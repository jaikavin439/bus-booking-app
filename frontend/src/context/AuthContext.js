import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from "react";
import * as api from "../services/mockApi";
const AuthContext = createContext(null);
const TOKEN_KEY = "busbooking_token";
const USER_KEY = "busbooking_user";
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);
        const decoded = api.decodeToken(storedToken);
        if (decoded && storedUser) {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
        }
        else {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
        }
        setLoading(false);
    }, []);
    async function login(email, password) {
        const { user: u, token: t } = await api.login(email, password);
        setUser(u);
        setToken(t);
        localStorage.setItem(TOKEN_KEY, t);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        return u;
    }
    async function register(name, email, phone, password) {
        const { user: u, token: t } = await api.register(name, email, phone, password);
        setUser(u);
        setToken(t);
        localStorage.setItem(TOKEN_KEY, t);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        return u;
    }
    function logout() {
        setUser(null);
        setToken(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }
    function refreshUser(patch) {
        setUser((prev) => {
            if (!prev)
                return prev;
            const next = { ...prev, ...patch };
            localStorage.setItem(USER_KEY, JSON.stringify(next));
            return next;
        });
    }
    return (_jsx(AuthContext.Provider, { value: { user, token, loading, login, register, logout, refreshUser }, children: children }));
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
//# sourceMappingURL=AuthContext.js.map