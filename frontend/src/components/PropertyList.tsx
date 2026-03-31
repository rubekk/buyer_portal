import { useState } from "react";
import { useFavourites } from "@/hooks/useFavourites";
import { useAuth } from "@/context/AuthContext";
import PropertyCard from "@/components/PropertyCard";
import { getPropertiesApi } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const ITEMS_PER_PAGE = 3;

const PropertyList = () => {
  const { user } = useAuth();
  const { isFavourite, addFavourite, removeFavourite, actionLoading } = useFavourites();
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [bedrooms, setBedrooms] = useState<string>("any");
  const [bathrooms, setBathrooms] = useState<string>("any");

  const propertiesQuery = useQuery({
    queryKey: ["properties", search, bedrooms, bathrooms],
    queryFn: () => getPropertiesApi({
      search: search || undefined,
      bedrooms: bedrooms === "any" ? undefined : Number(bedrooms),
      bathrooms: bathrooms === "any" ? undefined : Number(bathrooms),
    }),
    placeholderData: (previousData) => previousData,
  });

  const properties = propertiesQuery.data ?? [];

  if (propertiesQuery.isPending) {
    return (
      <section className="py-10 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </section>
    );
  }

  if (propertiesQuery.error) {
    return (
      <section className="py-10 text-center">
        <h2 className="text-2xl font-heading font-bold text-foreground mb-2">Available Properties</h2>
        <p className="text-destructive text-sm">{propertiesQuery.error.message}</p>
      </section>
    );
  }

  const totalPages = Math.ceil(properties.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProperties = properties.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <section className="space-y-8">
      <div className="bg-card p-6 rounded-xl border border-border shadow-sm space-y-6">
        <div className="flex items-center gap-2 text-foreground font-semibold">
          <SlidersHorizontal className="h-5 w-5" />
          <span>Filter Properties</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Title or City..."
                className="pl-9"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bedrooms">Min Bedrooms</Label>
            <Select 
              value={bedrooms} 
              onValueChange={(val) => {
                setBedrooms(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger id="bedrooms">
                <SelectValue placeholder="Any Bedrooms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Bedrooms</SelectItem>
                <SelectItem value="1">1+ Bedrooms</SelectItem>
                <SelectItem value="2">2+ Bedrooms</SelectItem>
                <SelectItem value="3">3+ Bedrooms</SelectItem>
                <SelectItem value="4">4+ Bedrooms</SelectItem>
                <SelectItem value="5">5+ Bedrooms</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bathrooms">Min Bathrooms</Label>
            <Select 
              value={bathrooms} 
              onValueChange={(val) => {
                setBathrooms(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger id="bathrooms">
                <SelectValue placeholder="Any Bathrooms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Bathrooms</SelectItem>
                <SelectItem value="1">1+ Bathrooms</SelectItem>
                <SelectItem value="2">2+ Bathrooms</SelectItem>
                <SelectItem value="3">3+ Bathrooms</SelectItem>
                <SelectItem value="4">4+ Bathrooms</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end h-full">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setSearch("");
                setBedrooms("any");
                setBathrooms("any");
                setCurrentPage(1);
              }}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-heading font-bold text-foreground">Available Properties</h2>
        <span className="text-sm text-muted-foreground">{properties.length} results found</span>
      </div>

      {propertiesQuery.isPending && (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )}

      {!propertiesQuery.isPending && properties.length === 0 && (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed border-border text-muted-foreground">
          <p>No properties match your filters.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedProperties.map((prop) => (
          <PropertyCard
            key={prop.id}
            property={prop}
            isFavourite={user ? isFavourite(prop.id) : false}
            isLoading={actionLoading === prop.id}
            onToggleFavourite={
              user
                ? () => (isFavourite(prop.id) ? removeFavourite(prop.id) : addFavourite(prop.id))
                : undefined
            }
            showFavButton={!!user}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination className="mt-8">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  isActive={page === currentPage}
                  onClick={() => setCurrentPage(page)}
                  className="cursor-pointer"
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </section>
  );
};

export default PropertyList;
