import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Bus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { Button, Input, Card } from "../components/ui/primitives";
export default function Login() {
    const { login } = useAuth();
    const { show } = useToast();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [email, setEmail] = useState("customer@busgo.in");
    const [password, setPassword] = useState("customer123");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    async function submit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login(email, password);
            show("Welcome back!", "success");
            const redirect = params.get("redirect");
            navigate(redirect ? decodeURIComponent(redirect) : "/");
        }
        catch (e) {
            setError(e.message || "Could not log in.");
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("div", { className: "max-w-sm mx-auto px-4 py-16", children: [_jsxs("div", { className: "flex flex-col items-center mb-6", children: [_jsx("span", { className: "grid place-items-center w-11 h-11 rounded-xl bg-amber-500 text-navy-950 mb-3", children: _jsx(Bus, { size: 22 }) }), _jsx("h1", { className: "font-display font-bold text-xl text-ink", children: "Log in to BusGo" })] }), _jsxs(Card, { className: "p-6", children: [_jsxs("form", { onSubmit: submit, className: "space-y-4", children: [_jsx(Input, { label: "Email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true }), _jsx(Input, { label: "Password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), required: true }), error && _jsx("p", { className: "text-sm text-red-600", role: "alert", children: error }), _jsx(Button, { type: "submit", className: "w-full", disabled: loading, children: loading ? "Logging in…" : "Log in" })] }), _jsx("p", { className: "text-xs text-ink-soft mt-4 text-center", children: "Demo accounts: customer@busgo.in / customer123" })] }), _jsxs("p", { className: "text-center text-sm text-ink-soft mt-4", children: ["New here? ", _jsx(Link, { to: "/register", className: "font-semibold text-navy-700 hover:underline", children: "Create an account" })] })] }));
}
//# sourceMappingURL=Login.js.map