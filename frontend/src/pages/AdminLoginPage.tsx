import { useState } from "react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { adminLoginApi } from "@/services/adminApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Loader2, Shield } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

const AdminLoginPage = () => {
  const { login, admin, loading: authLoading } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const adminLoginMutation = useMutation({
    mutationFn: () => adminLoginApi(email.trim(), password),
    onSuccess: (res) => {
      login(res.token, res.user);
      navigate("/admin");
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Admin login failed";
      setError(message);
    }
  });

  if (authLoading) return null;
  if (admin) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    await adminLoginMutation.mutateAsync();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-muted/30">
      <div className="flex items-center gap-2 mb-10">
        <Shield className="h-7 w-7 text-primary" />
        <span className="font-heading text-2xl font-bold text-foreground">Admin Portal</span>
      </div>
      <div className="w-full max-w-md bg-card p-8 rounded-xl border border-border shadow-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground">Admin Login</h1>
          <p className="text-muted-foreground mt-2">Sign in to manage properties & users</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={adminLoginMutation.isPending}>
            {adminLoginMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Login
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
