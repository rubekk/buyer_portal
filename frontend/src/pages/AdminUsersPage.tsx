import { useAdminAuth } from "@/context/AdminAuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import AdminNavbar from "@/components/AdminNavbar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { listUsersApi } from "@/services/adminApi";
import { Loader2, Eye } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const AdminUsersPage = () => {
  const { admin, loading: authLoading } = useAdminAuth();
  const navigate = useNavigate();
  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: listUsersApi,
    enabled: !!admin,
    retry: false
  });

  const users = usersQuery.data ?? [];

  if (authLoading) {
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
        <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Users</h1>

        <div className="bg-card rounded-lg border border-border">
          {usersQuery.isPending ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : usersQuery.error ? (
            <div className="text-center py-12 text-destructive">{usersQuery.error.message}</div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No registered users yet.</div>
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
                {users?.map((u) => (
                  <TableRow key={u.email}>
                    <TableCell className="font-medium text-foreground">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">{u.role}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/admin/users/${u.id}/favourites`)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Favourites
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminUsersPage;
