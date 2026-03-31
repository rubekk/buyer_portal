import { useAuth } from "@/context/AuthContext";
import { Navigate } from "react-router-dom";
import LoginForm from "@/components/LoginForm";
import { Home } from "lucide-react";

const LoginPage = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
      <div className="flex items-center gap-2 mb-10">
        <Home className="h-7 w-7 text-primary" />
        <span className="font-heading text-2xl font-bold text-foreground">BuyerPortal</span>
      </div>
      <div className="w-full max-w-md bg-card p-8 rounded-xl border border-border shadow-sm">
        <LoginForm />
      </div>
    </div>
  );
};

export default LoginPage;
