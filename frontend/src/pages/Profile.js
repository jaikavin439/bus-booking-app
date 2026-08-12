import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as api from "../services/mockApi";
import { useToast } from "../components/ui/Toast";
import { Button, Input, Card, EmptyState } from "../components/ui/primitives";
export default function Profile() {
    const { user, refreshUser } = useAuth();
    const { show } = useToast();
    const [name, setName] = useState(user?.name || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [saving, setSaving] = useState(false);
    const [currentPw, setCurrentPw] = useState("");
    const [newPw, setNewPw] = useState("");
    const [pwError, setPwError] = useState("");
    const [pwSaving, setPwSaving] = useState(false);
    if (!user) {
        return _jsx(EmptyState, { title: "Log in to view your profile", message: "Sign in to manage your account details.", action: _jsx(Link, { to: "/login", className: "text-sm font-semibold text-navy-700 hover:underline", children: "Log in" }) });
    }
    async function saveProfile(e) {
        e.preventDefault();
        setSaving(true);
        try {
            await api.updateProfile(user.id, { name, phone });
            refreshUser({ name, phone });
            show("Profile updated.", "success");
        }
        catch (e) {
            show(e.message || "Could not update profile.", "error");
        }
        finally {
            setSaving(false);
        }
    }
    async function savePassword(e) {
        e.preventDefault();
        setPwError("");
        if (newPw.length < 6) {
            setPwError("New password must be at least 6 characters.");
            return;
        }
        setPwSaving(true);
        try {
            await api.changePassword(user.id, currentPw, newPw);
            show("Password changed.", "success");
            setCurrentPw("");
            setNewPw("");
        }
        catch (e) {
            setPwError(e.message || "Could not change password.");
        }
        finally {
            setPwSaving(false);
        }
    }
    return (_jsxs("div", { className: "max-w-2xl mx-auto px-4 sm:px-6 py-8", children: [_jsxs("div", { className: "flex items-center gap-3 mb-6", children: [_jsx("span", { className: "grid place-items-center w-14 h-14 rounded-full bg-amber-500 text-navy-950 font-display font-bold text-xl", children: user.name.charAt(0).toUpperCase() }), _jsxs("div", { children: [_jsx("h1", { className: "font-display font-bold text-xl text-ink", children: user.name }), _jsx("p", { className: "text-sm text-ink-soft", children: user.email })] })] }), _jsxs(Card, { className: "p-5 mb-5", children: [_jsx("h2", { className: "font-display font-semibold text-ink mb-4", children: "Personal details" }), _jsxs("form", { onSubmit: saveProfile, className: "space-y-4", children: [_jsx(Input, { label: "Full name", value: name, onChange: (e) => setName(e.target.value) }), _jsx(Input, { label: "Email", value: user.email, disabled: true }), _jsx(Input, { label: "Phone number", value: phone, onChange: (e) => setPhone(e.target.value) }), _jsx(Button, { type: "submit", disabled: saving, children: saving ? "Saving…" : "Save changes" })] })] }), _jsxs(Card, { className: "p-5", children: [_jsx("h2", { className: "font-display font-semibold text-ink mb-4", children: "Change password" }), _jsxs("form", { onSubmit: savePassword, className: "space-y-4", children: [_jsx(Input, { label: "Current password", type: "password", value: currentPw, onChange: (e) => setCurrentPw(e.target.value) }), _jsx(Input, { label: "New password", type: "password", value: newPw, onChange: (e) => setNewPw(e.target.value) }), pwError && _jsx("p", { className: "text-sm text-red-600", role: "alert", children: pwError }), _jsx(Button, { type: "submit", variant: "outline", disabled: pwSaving, children: pwSaving ? "Updating…" : "Update password" })] })] })] }));
}
//# sourceMappingURL=Profile.js.map