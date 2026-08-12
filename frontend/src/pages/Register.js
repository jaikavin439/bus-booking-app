import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { Button, Input, Card } from "../components/ui/primitives";
export default function Register() {
    const { register } = useAuth();
    const { show } = useToast();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [loading, setLoading] = useState(false);
    function validate() {
        const errs = {};
        if (!name.trim())
            errs.name = "Name is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            errs.email = "Enter a valid email.";
        if (!/^[6-9]\d{9}$/.test(phone))
            errs.phone = "Enter a valid 10-digit phone number.";
        if (password.length < 6)
            errs.password = "Password must be at least 6 characters.";
        setErrors(errs);
        return Object.keys(errs).length === 0;
    }
    async function submit(e) {
        e.preventDefault();
        setFormError("");
        if (!validate())
            return;
        setLoading(true);
        try {
            await register(name, email, phone, password);
            show("Account created. Welcome to BusGo!", "success");
            navigate("/");
        }
        catch (e) {
            setFormError(e.message || "Could not create account.");
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("div", { className: "max-w-sm mx-auto px-4 py-16", children: [_jsxs("div", { className: "flex flex-col items-center mb-6", children: [_jsx("span", { className: "grid place-items-center w-11 h-11 rounded-xl bg-amber-500 text-navy-950 mb-3", children: _jsx(Bus, { size: 22 }) }), _jsx("h1", { className: "font-display font-bold text-xl text-ink", children: "Create your account" })] }), _jsx(Card, { className: "p-6", children: _jsxs("form", { onSubmit: submit, className: "space-y-4", children: [_jsx(Input, { label: "Full name", value: name, onChange: (e) => setName(e.target.value), error: errors.name }), _jsx(Input, { label: "Email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), error: errors.email }), _jsx(Input, { label: "Phone number", value: phone, onChange: (e) => setPhone(e.target.value), error: errors.phone, placeholder: "9876543210" }), _jsx(Input, { label: "Password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), error: errors.password }), formError && _jsx("p", { className: "text-sm text-red-600", role: "alert", children: formError }), _jsx(Button, { type: "submit", className: "w-full", disabled: loading, children: loading ? "Creating account…" : "Sign up" })] }) }), _jsxs("p", { className: "text-center text-sm text-ink-soft mt-4", children: ["Already have an account? ", _jsx(Link, { to: "/login", className: "font-semibold text-navy-700 hover:underline", children: "Log in" })] })] }));
}
//# sourceMappingURL=Register.js.map