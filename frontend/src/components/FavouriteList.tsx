import { useFavourites } from "@/hooks/useFavourites";
import { Button } from "@/components/ui/button";
import { Heart, Loader2, X } from "lucide-react";
import { getPropertiesApi } from "@/services/api";
import { useQuery } from "@tanstack/react-query";

const FavouriteList = () => {
  const { favourites, loading, actionLoading, removeFavourite, error } = useFavourites();
  const propertiesQuery = useQuery({
    queryKey: ["properties"],
    queryFn: getPropertiesApi
  });

  const properties = propertiesQuery.data ?? [];

  const favouriteProperties = properties.filter((p) => favourites.includes(p.id));

  if (loading || propertiesQuery.isPending) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error || propertiesQuery.error) {
    return (
      <section>
        <h2 className="text-2xl font-heading font-bold text-foreground mb-5 flex items-center gap-2">
          <Heart className="h-5 w-5 text-destructive fill-destructive" />
          My Favourites
        </h2>
        <div className="text-sm text-destructive">{error ?? propertiesQuery.error?.message}</div>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-2xl font-heading font-bold text-foreground mb-5 flex items-center gap-2">
        <Heart className="h-5 w-5 text-destructive fill-destructive" />
        My Favourites
      </h2>

      {favouriteProperties.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-lg border border-border">
          <Heart className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">No favourites yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Browse properties below and tap the heart icon to save them here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {favouriteProperties.map((prop) => (
            <div
              key={prop.id}
              className="flex items-center gap-4 p-3 bg-card rounded-lg border border-border hover:border-primary/30 transition-colors"
            >
              <img
                src={prop.image}
                alt={prop.name}
                className="w-20 h-16 rounded-md object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground truncate">{prop.name}</h4>
                <p className="text-sm text-muted-foreground">{prop.location} · {prop.price}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFavourite(prop.id)}
                disabled={actionLoading === prop.id}
                className="shrink-0 text-muted-foreground hover:text-destructive"
              >
                {actionLoading === prop.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <X className="h-4 w-4" />
                )}
                <span className="ml-1 hidden sm:inline">Remove</span>
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default FavouriteList;
