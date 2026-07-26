import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { register } from "../services/authService";
import BrandLogo from "../components/ui/BrandLogo";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import PageWrapper from "../components/ui/PageWrapper";
import Spotlight from "../components/ui/Spotlight";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const from = location.state?.from || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (isRegister) {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError("Name, email, and password are required.");
        return;
      }

      try {
        setLoading(true);
        const res = await register({
          name: name.trim(),
          email: email.toLowerCase().trim(),
          phone: phone.trim(),
          password,
        });

        if (res.data?.success) {
          setSuccess("Account registered successfully! Please sign in below.");
          setIsRegister(false);
          setName("");
          setPhone("");
          setPassword("");
        } else {
          setError(res.data?.message || "Registration failed.");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Registration failed. Try again.");
      } finally {
        setLoading(false);
      }
    } else {
      try {
        setLoading(true);
        const result = await login(email, password);
        if (result?.success) {
          navigate(from, { replace: true });
        } else {
          setError(result?.message || "Login failed");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Invalid credentials");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <PageWrapper>
      <Spotlight className="min-h-screen hero-premium flex flex-col items-center justify-center p-6">
        <div className="mb-8 animate-fade-down">
          <BrandLogo />
        </div>

        <Card premium animate className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-brand-900 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-brand-500 text-sm mt-1">
              Sign in to your SnapShare console
            </p>
          </div>

          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700 font-medium mb-4">
              {success}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 font-medium mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" variant="accent" size="lg" shine disabled={loading} className="w-full">
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </Card>
      </Spotlight>
    </PageWrapper>
  );
}

export default Login;
