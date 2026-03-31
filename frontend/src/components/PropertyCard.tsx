import { Property } from "@/data/properties";
import { Button } from "@/components/ui/button";
import { Heart, Bed, Bath, Maximize, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PropertyCardProps {
  property: Property;
  isFavourite: boolean;
  isLoading: boolean;
  onToggleFavourite?: () => void;
  showFavButton?: boolean;
}

const PropertyCard = ({ property, isFavourite, isLoading, onToggleFavourite, showFavButton = true }: PropertyCardProps) => {
  const navigate = useNavigate();

  return (
    <div className="group bg-card rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div
        className="relative aspect-[4/3] overflow-hidden cursor-pointer"
        onClick={() => navigate(`/property/${property.id}`)}
      >
        <img
          src={property.image}
          alt={property.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {showFavButton && onToggleFavourite && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavourite();
            }}
            disabled={isLoading}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-card/80 backdrop-blur-sm hover:bg-card"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <Heart
                className={`h-4 w-4 transition-colors ${
                  isFavourite ? "fill-destructive text-destructive" : "text-muted-foreground"
                }`}
              />
            )}
          </Button>
        )}
        <div className="absolute bottom-3 left-3 bg-card/90 backdrop-blur-sm px-3 py-1 rounded-md">
          <span className="font-heading font-bold text-foreground">{property.price}</span>
        </div>
      </div>

      <div className="p-4 cursor-pointer" onClick={() => navigate(`/property/${property.id}`)}>
        <h3 className="font-heading font-semibold text-foreground text-lg">{property.name}</h3>
        <p className="text-sm text-muted-foreground mt-0.5">{property.location}</p>

        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Bed className="h-3.5 w-3.5" /> {property.bedrooms} bed
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-3.5 w-3.5" /> {property.bathrooms} bath
          </span>
          <span className="flex items-center gap-1">
            <Maximize className="h-3.5 w-3.5" /> {property.sqft.toLocaleString()} sqft
          </span>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
