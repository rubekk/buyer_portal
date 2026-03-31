import { useEffect, useState } from "react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "@/components/AdminNavbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addPropertyApi, listAdminPropertiesApi, updatePropertyApi } from "@/services/adminApi";
import { uploadImageApi } from "@/services/api";
import { ArrowLeft, Loader2, Upload, X, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const AdminPropertyForm = () => {
  const { admin, loading: authLoading } = useAdminAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEdit = id && id !== "new";

  const propertiesQuery = useQuery({
    queryKey: ["admin", "properties"],
    queryFn: listAdminPropertiesApi,
    enabled: !!admin
  });

  const existing = isEdit ? (propertiesQuery.data ?? []).find((p) => p.id === id) : null;

  const [title, setTitle] = useState(existing?.name || "");
  const [city, setCity] = useState(existing?.location || "");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState(existing?.bedrooms?.toString() || "0");
  const [bathrooms, setBathrooms] = useState(existing?.bathrooms?.toString() || "0");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState(existing?.image || "");
  const [isUploading, setIsUploading] = useState(false);

  const createPropertyMutation = useMutation({
    mutationFn: addPropertyApi,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
      await queryClient.invalidateQueries({ queryKey: ["properties"] });
      toast({ title: "Property added successfully" });
      navigate("/admin");
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save property",
        variant: "destructive"
      });
    }
  });

  const updatePropertyMutation = useMutation({
    mutationFn: ({ id, input }: { id: number; input: any }) => updatePropertyApi(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
      await queryClient.invalidateQueries({ queryKey: ["properties"] });
      toast({ title: "Property updated successfully" });
      navigate("/admin");
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update property",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    if (existing) {
      setTitle(existing.name);
      setCity(existing.location);
      setPrice(existing.price?.replace(/[^\d.]/g, "") || "");
      setBedrooms(existing.bedrooms?.toString() || "0");
      setBathrooms((existing.bathrooms ?? 0).toString());
      setImageUrl(existing.image || "");
    }
  }, [existing]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImageUrl("");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!admin) return <Navigate to="/admin/login" replace />;

  if (propertiesQuery.isPending) {
    return (
      <div className="min-h-screen bg-background">
        <AdminNavbar />
        <main className="container mx-auto px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (isEdit && !existing) {
    return (
      <div className="min-h-screen bg-background">
        <AdminNavbar />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-heading font-bold text-foreground mb-2">Property Not Found</h1>
          <Button onClick={() => navigate("/admin")}>Back to Properties</Button>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !city || !price) return;

    const parsedPrice = Number(price);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast({
        title: "Invalid price",
        description: "Please enter a valid non-negative numeric price",
        variant: "destructive"
      });
      return;
    }

    let finalImageUrl = existing?.image || null;

    if (imageFile) {
      setIsUploading(true);
      try {
        const uploadResult = await uploadImageApi(imageFile);
        finalImageUrl = uploadResult.imageUrl;
      } catch (error: unknown) {
        toast({
          title: "Upload failed",
          description: error instanceof Error ? error.message : "Failed to upload image",
          variant: "destructive"
        });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    } else if (!imageUrl && !imageFile) {
      // If image was removed
      finalImageUrl = null;
    }

    if (isEdit) {
      await updatePropertyMutation.mutateAsync({
        id: Number(id),
        input: {
          title: title.trim(),
          city: city.trim(),
          price: parsedPrice,
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          imageUrl: finalImageUrl
        }
      });
      return;
    }

    await createPropertyMutation.mutateAsync({
      title: title.trim(),
      city: city.trim(),
      price: parsedPrice,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      imageUrl: finalImageUrl
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminNavbar />
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Button variant="ghost" size="sm" onClick={() => navigate("/admin")} className="mb-4 text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Properties
        </Button>

        <h1 className="text-2xl font-heading font-bold text-foreground mb-6">
          {isEdit ? "Edit Property" : "Add New Property"}
        </h1>



        <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-lg border border-border">
          <div className="space-y-1.5">
            <Label htmlFor="prop-name">Property Name *</Label>
            <Input id="prop-name" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sunset View Villa" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prop-location">Location *</Label>
            <Input id="prop-location" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Beverly Hills, CA" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prop-price">Price *</Label>
            <Input
              id="prop-price"
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1250000"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prop-beds">Bedrooms</Label>
              <Input id="prop-beds" type="number" min={0} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prop-baths">Bathrooms</Label>
              <Input id="prop-baths" type="number" min={0} value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Property Image</Label>
            <div className="flex flex-col gap-4">
              {imageUrl ? (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border group">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-background rounded-full border border-border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4 text-foreground" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full aspect-video rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <div className="p-3 rounded-full bg-primary/10 mb-3">
                      <Upload className="h-6 w-6 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-foreground">Click to upload property image</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP up to 5MB</p>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={createPropertyMutation.isPending || updatePropertyMutation.isPending || isUploading}>
            {(createPropertyMutation.isPending || updatePropertyMutation.isPending || isUploading) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEdit ? "Save Changes" : "Add Property"}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default AdminPropertyForm;
