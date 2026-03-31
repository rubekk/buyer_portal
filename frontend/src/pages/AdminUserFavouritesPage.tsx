import { useAdminAuth } from "@/context/AdminAuthContext";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "@/components/AdminNavbar";
import { getUserFavouritesApi } from "@/services/adminApi";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listAdminPropertiesApi } from "@/services/adminApi";

const AdminUserFavouritesPage = () => {
  const { admin, loading: authLoading } = useAdminAuth();
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const favouritesQuery = useQuery({
    queryKey: ["admin", "user-favourites", userId],
    queryFn: () => (userId ? getUserFavouritesApi(Number(userId)) : Promise.resolve([])),
    enabled: !!admin && !!userId,
    retry: false
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!admin) return <Navigate to="/admin/login" replace />;

  const favs = favouritesQuery.data ?? [];

  return (
    <div className="min-h-screen bg-background">
      <AdminNavbar />
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" size="sm" onClick={() => navigate("/admin/users")} className="mb-4 text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Users
        </Button>

        <h1 className="text-2xl font-heading font-bold text-foreground mb-1">
          User Favourites
        </h1>
        <p className="text-muted-foreground mb-6">{favs.length} favourited properties</p>

        {favouritesQuery.isPending ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : favouritesQuery.error ? (
          <div className="text-center py-12 bg-card rounded-lg border border-border text-destructive">
            {favouritesQuery.error.message}
          </div>
        ) : favs.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <Heart className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">This user has no favourites yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {favs.map((fav) => (
              <div key={fav.id} className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border hover:border-primary/30 transition-all">
                <div className="p-3 bg-primary/5 rounded-full">
                   <Heart className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground truncate">{fav.propertyTitle || `Property ID: ${fav.propertyId}`}</h4>
                  <p className="text-sm text-muted-foreground">{fav.propertyCity || "No location data"}</p>
                </div>
                <div className="text-right text-xs text-muted-foreground tabular-nums">
                   Added on {new Date(fav.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminUserFavouritesPage;
