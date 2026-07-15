import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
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

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const from = location.state?.from || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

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
  };

  return (
    <PageWrapper>
      <Spotlight className="min-h-screen hero-premium flex flex-col items-center justify-center p-6">
        <div className="mb-8 animate-fade-down">
          <BrandLogo />
        </div>

        <Card premium animate className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-brand-900 tracking-tight">Welcome Back</h1>
            <p className="text-brand-500 text-sm mt-1">Sign in to your SnapShare studio console</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              placeholder="you@studio.com"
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

            {error && (
              <p className="text-red-600 text-xs font-medium">{error}</p>
            )}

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
