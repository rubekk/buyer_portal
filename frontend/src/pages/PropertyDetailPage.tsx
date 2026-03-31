import { useAuth } from "@/context/AuthContext";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { useFavourites } from "@/hooks/useFavourites";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Bed, Bath, Maximize, ArrowLeft, MapPin, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPropertyByIdApi } from "@/services/api";

const PropertyDetailPage = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isFavourite, addFavourite, removeFavourite, actionLoading } = useFavourites();
  const propertyQuery = useQuery({
    queryKey: ["property", id],
    queryFn: () => getPropertyByIdApi(id ?? ""),
    enabled: !!id
  });

  if (propertyQuery.isPending) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  const property = propertyQuery.data;

  if (!property || propertyQuery.error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-heading font-bold text-foreground mb-2">Property Not Found</h1>
          <p className="text-muted-foreground mb-6">
            {propertyQuery.error?.message ?? "The property you're looking for doesn't exist."}
          </p>
          <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
        </main>
      </div>
    );
  }

  const liked = user ? isFavourite(property.id) : false;
  const isLoading = actionLoading === property.id;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4 text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back
        </Button>

        <div className="rounded-xl overflow-hidden border border-border">
          <div className="aspect-[16/9] overflow-hidden">
            <img src={property.image} alt={property.name} className="w-full h-full object-cover" />
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-heading font-bold text-foreground">{property.name}</h1>
                <p className="flex items-center gap-1.5 text-muted-foreground mt-1">
                  <MapPin className="h-4 w-4" />
                  {property.location}
                </p>
              </div>
              {user ? (
                <Button
                  variant={liked ? "destructive" : "outline"}
                  onClick={() => (liked ? removeFavourite(property.id) : addFavourite(property.id))}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  ) : (
                    <Heart className={`h-4 w-4 mr-1.5 ${liked ? "fill-current" : ""}`} />
                  )}
                  {liked ? "Remove Favourite" : "Add to Favourites"}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => navigate("/login")}>
                  <Heart className="h-4 w-4 mr-1.5" />
                  Sign in to Favourite
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-3xl font-heading font-bold text-primary">{property.price}</span>
            </div>

            <div className="flex items-center gap-6">
              <Badge variant="secondary" className="text-sm px-3 py-1.5">
                <Bed className="h-4 w-4 mr-1.5" /> {property.bedrooms} Bedrooms
              </Badge>
              <Badge variant="secondary" className="text-sm px-3 py-1.5">
                <Bath className="h-4 w-4 mr-1.5" /> {property.bathrooms} Bathrooms
              </Badge>
              <Badge variant="secondary" className="text-sm px-3 py-1.5">
                <Maximize className="h-4 w-4 mr-1.5" /> {property.sqft.toLocaleString()} sqft
              </Badge>
            </div>

            <div>
              <h2 className="text-lg font-heading font-semibold text-foreground mb-2">About this property</h2>
              <p className="text-muted-foreground leading-relaxed">
                This stunning {property.bedrooms}-bedroom, {property.bathrooms}-bathroom property is located in the
                heart of {property.location}. Spanning {property.sqft.toLocaleString()} square feet, it offers
                spacious living areas, modern amenities, and beautiful surroundings.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PropertyDetailPage;
