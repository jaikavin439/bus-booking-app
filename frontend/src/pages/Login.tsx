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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      show("Welcome back!", "success");
      const redirect = params.get("redirect");
      navigate(redirect ? decodeURIComponent(redirect) : "/");
    } catch (e: any) {
      setError(e.message || "Could not log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <div className="flex flex-col items-center mb-6">
        <span className="grid place-items-center w-11 h-11 rounded-xl bg-amber-500 text-navy-950 mb-3"><Bus size={22} /></span>
        <h1 className="font-display font-bold text-xl text-ink">Log in to BusGo</h1>
      </div>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Logging in…" : "Log in"}</Button>
        </form>
        <p className="text-xs text-ink-soft mt-4 text-center">
          Demo accounts: customer@busgo.in / customer123
        </p>
      </Card>
      <p className="text-center text-sm text-ink-soft mt-4">
        New here? <Link to="/register" className="font-semibold text-navy-700 hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
