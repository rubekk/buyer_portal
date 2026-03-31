import { useAdminAuth } from "@/context/AdminAuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import AdminNavbar from "@/components/AdminNavbar";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listAdminPropertiesApi, listUsersApi, getUserFavouritesApi } from "@/services/adminApi";
import { Plus, Loader2, Users as UsersIcon, Home, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const AdminDashboard = () => {
  const { admin, loading } = useAdminAuth();
  const navigate = useNavigate();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const propertiesQuery = useQuery({
    queryKey: ["admin", "properties"],
    queryFn: listAdminPropertiesApi,
    enabled: !!admin
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: listUsersApi,
    enabled: !!admin
  });

  const favouritesQuery = useQuery({
    queryKey: ["admin", "user-favourites", selectedUserId],
    queryFn: () => (selectedUserId ? getUserFavouritesApi(selectedUserId) : Promise.resolve([])),
    enabled: !!admin && !!selectedUserId
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-background">
      <AdminNavbar />
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="properties" className="space-y-6">
          <div className="flex items-center justify-between overflow-x-auto pb-2">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="properties" className="flex items-center gap-2">
                <Home className="h-4 w-4" /> Properties
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <UsersIcon className="h-4 w-4" /> Users
              </TabsTrigger>
            </TabsList>

            <Button onClick={() => navigate("/admin/property/new")}>
              <Plus className="h-4 w-4 mr-1.5" />
              Add Property
            </Button>
          </div>

          <TabsContent value="properties" className="space-y-4">
            <div className="bg-card rounded-lg border border-border">
              {propertiesQuery.isPending ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : propertiesQuery.error ? (
                <div className="text-sm text-destructive p-8 text-center">{propertiesQuery.error.message}</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Image</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stats</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(propertiesQuery.data ?? []).map((prop) => (
                      <TableRow key={prop.id}>
                        <TableCell>
                          <img src={prop.image} alt={prop.name} className="w-16 h-12 rounded-md object-cover border border-border" />
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">{prop.name}</TableCell>
                        <TableCell className="text-muted-foreground">{prop.location}</TableCell>
                        <TableCell className="font-bold text-primary">{prop.price}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                            <span>{prop.bedrooms} Bed</span>
                            <span>{prop.bathrooms} Bath</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            onClick={() => navigate(`/admin/property/${prop.id}`)}
                            className="bg-primary/5 hover:bg-primary/10 text-primary border-none shadow-none"
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="bg-card rounded-lg border border-border">
              {usersQuery.isPending ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : usersQuery.error ? (
                <div className="text-sm text-destructive p-8 text-center">{usersQuery.error.message}</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(usersQuery.data ?? []).map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium text-foreground">{u.name}</TableCell>
                        <TableCell className="text-muted-foreground">{u.email}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {u.role}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setSelectedUserId(u.id)}
                            className="text-primary hover:text-primary hover:bg-primary/5"
                          >
                            <Heart className="h-4 w-4 mr-1.5" />
                            View Favourites
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={!!selectedUserId} onOpenChange={(open) => !open && setSelectedUserId(null)}>
        <DialogContent className="max-w-md max-h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-6 border-b border-border">
            <DialogTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-destructive fill-destructive" />
              User Favourites
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-6">
            {favouritesQuery.isPending ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : favouritesQuery.error ? (
              <p className="text-center text-destructive text-sm italic">{favouritesQuery.error.message}</p>
            ) : (favouritesQuery.data ?? []).length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Heart className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>This user hasn't added any properties to favourites yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(favouritesQuery.data ?? []).map((fav) => (
                  <div key={fav.id} className="group p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-all">
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {fav.propertyTitle || `Property ID: ${fav.propertyId}`}
                    </p>
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-xs text-muted-foreground italic">{fav.propertyCity || "No location data"}</p>
                      <p className="text-xs text-muted-foreground opacity-70 tabular-nums">{new Date(fav.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
