import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginApi, registerApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

const LoginForm = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const authMutation = useMutation({
    mutationFn: async () => {
      if (isRegister) {
        return registerApi(name.trim(), email.trim(), password);
      }

      return loginApi(email.trim(), password);
    },
    onSuccess: (res) => {
      login(res.token, res.user);
      navigate("/dashboard");
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setError(message);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    if (isRegister && !name.trim()) {
      setError("Please enter your name");
      return;
    }

    await authMutation.mutateAsync();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-heading font-bold text-foreground">
          {isRegister ? "Create Account" : "Welcome Back"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isRegister
            ? "Sign up to start browsing properties"
            : "Sign in to your buyer portal"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {isRegister && (
          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Alex Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="buyer@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={authMutation.isPending}>
          {authMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {isRegister ? "Create Account" : "Login"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-6">
        {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
        <button
          type="button"
          onClick={() => { setIsRegister(!isRegister); setError(""); }}
          className="text-primary font-medium hover:underline"
        >
          {isRegister ? "Sign in" : "Register"}
        </button>
      </p>
    </div>
  );
};

export default LoginForm;
