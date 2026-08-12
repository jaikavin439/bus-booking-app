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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email.";
    if (!/^[6-9]\d{9}$/.test(phone)) errs.phone = "Enter a valid 10-digit phone number.";
    if (password.length < 6) errs.password = "Password must be at least 6 characters.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await register(name, email, phone, password);
      show("Account created. Welcome to BusGo!", "success");
      navigate("/");
    } catch (e: any) {
      setFormError(e.message || "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <div className="flex flex-col items-center mb-6">
        <span className="grid place-items-center w-11 h-11 rounded-xl bg-amber-500 text-navy-950 mb-3"><Bus size={22} /></span>
        <h1 className="font-display font-bold text-xl text-ink">Create your account</h1>
      </div>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4">
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
          <Input label="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} placeholder="9876543210" />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          {formError && <p className="text-sm text-red-600" role="alert">{formError}</p>}
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating account…" : "Sign up"}</Button>
        </form>
      </Card>
      <p className="text-center text-sm text-ink-soft mt-4">
        Already have an account? <Link to="/login" className="font-semibold text-navy-700 hover:underline">Log in</Link>
      </p>
    </div>
  );
}
