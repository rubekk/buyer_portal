import { useAdminAuth } from "@/context/AdminAuthContext";
import { Button } from "@/components/ui/button";
import { Shield, LogOut, Building, Users } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const AdminNavbar = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const linkClass = (path: string) =>
    `text-sm font-medium transition-colors ${
      location.pathname === path
        ? "text-primary"
        : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <button
          onClick={() => navigate("/admin")}
          className="flex items-center gap-2 font-heading text-xl font-bold text-foreground hover:text-primary transition-colors"
        >
          <Shield className="h-5 w-5 text-primary" />
          Admin Portal
        </button>

        {admin && (
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/admin")} className={linkClass("/admin")}>
              <span className="flex items-center gap-1.5">
                <Building className="h-4 w-4" />
                Properties
              </span>
            </button>
            <button onClick={() => navigate("/admin/users")} className={linkClass("/admin/users")}>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                Users
              </span>
            </button>
            <div className="h-5 w-px bg-border" />
            <span className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{admin.name}</span>
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1.5" />
              Logout
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default AdminNavbar;
