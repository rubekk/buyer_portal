import { useCallback, useState } from "react";
import { getFavouritesApi, addFavouriteApi, removeFavouriteApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useFavourites() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const favouritesQuery = useQuery({
    queryKey: ["favourites"],
    queryFn: getFavouritesApi,
    enabled: !!token,
    retry: false
  });

  const addMutation = useMutation({
    mutationFn: (propertyId: string) => addFavouriteApi(propertyId),
    onMutate: (propertyId: string) => {
      setActionLoading(propertyId);
    },
    onSettled: () => {
      setActionLoading(null);
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
    }
  });

  const removeMutation = useMutation({
    mutationFn: (propertyId: string) => removeFavouriteApi(propertyId),
    onMutate: (propertyId: string) => {
      setActionLoading(propertyId);
    },
    onSettled: () => {
      setActionLoading(null);
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
    }
  });

  const favourites = favouritesQuery.data?.map((item) => item.propertyId) ?? [];
  const loading = !!token && favouritesQuery.isPending;
  const error = (favouritesQuery.error || addMutation.error || removeMutation.error) as Error | null;

  const addFavourite = useCallback(async (propertyId: string) => {
    await addMutation.mutateAsync(propertyId);
  }, [addMutation]);

  const removeFavourite = useCallback(async (propertyId: string) => {
    await removeMutation.mutateAsync(propertyId);
  }, [removeMutation]);

  const isFavourite = useCallback(
    (propertyId: string) => favourites.includes(propertyId),
    [favourites]
  );

  return {
    favourites,
    loading,
    actionLoading,
    error: error?.message ?? null,
    addFavourite,
    removeFavourite,
    isFavourite
  };
}
