import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Home, LogOut, Heart, LogIn } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/dashboard");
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
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 font-heading text-xl font-bold text-foreground hover:text-primary transition-colors"
        >
          <Home className="h-5 w-5 text-primary" />
          BuyerPortal
        </button>

        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className={linkClass("/dashboard")}>
            Properties
          </button>
          {user ? (
            <>
              <button onClick={() => navigate("/favourites")} className={linkClass("/favourites")}>
                <span className="flex items-center gap-1.5">
                  <Heart className="h-4 w-4" />
                  Favourites
                </span>
              </button>
              <div className="h-5 w-px bg-border" />
              <span className="text-sm text-muted-foreground">
                Hi, <span className="font-medium text-foreground">{user.name}</span>
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1.5" />
                Logout
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => navigate("/login")}>
              <LogIn className="h-4 w-4 mr-1.5" />
              Sign In
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
