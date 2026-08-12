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
    return <EmptyState title="Log in to view your profile" message="Sign in to manage your account details." action={<Link to="/login" className="text-sm font-semibold text-navy-700 hover:underline">Log in</Link>} />;
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile(user!.id, { name, phone });
      refreshUser({ name, phone });
      show("Profile updated.", "success");
    } catch (e: any) {
      show(e.message || "Could not update profile.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    if (newPw.length < 6) { setPwError("New password must be at least 6 characters."); return; }
    setPwSaving(true);
    try {
      await api.changePassword(user!.id, currentPw, newPw);
      show("Password changed.", "success");
      setCurrentPw(""); setNewPw("");
    } catch (e: any) {
      setPwError(e.message || "Could not change password.");
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="grid place-items-center w-14 h-14 rounded-full bg-amber-500 text-navy-950 font-display font-bold text-xl">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <h1 className="font-display font-bold text-xl text-ink">{user.name}</h1>
          <p className="text-sm text-ink-soft">{user.email}</p>
        </div>
      </div>

      <Card className="p-5 mb-5">
        <h2 className="font-display font-semibold text-ink mb-4">Personal details</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" value={user.email} disabled />
          <Input label="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="font-display font-semibold text-ink mb-4">Change password</h2>
        <form onSubmit={savePassword} className="space-y-4">
          <Input label="Current password" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
          <Input label="New password" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          {pwError && <p className="text-sm text-red-600" role="alert">{pwError}</p>}
          <Button type="submit" variant="outline" disabled={pwSaving}>{pwSaving ? "Updating…" : "Update password"}</Button>
        </form>
      </Card>
    </div>
  );
}
