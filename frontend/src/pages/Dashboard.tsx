import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import PropertyList from "@/components/PropertyList";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 space-y-10">
        {user && (
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
          </div>
        )}
        {!user && (
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">Browse Properties</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Sign in to save your favourite properties.
            </p>
          </div>
        )}
        <PropertyList />
      </main>
    </div>
  );
};

export default Dashboard;
