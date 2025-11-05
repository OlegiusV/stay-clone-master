import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface PropertyCardProps {
  id: string;
  title: string;
  city: string;
  country: string;
  price: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
}

const PropertyCard = ({
  id,
  title,
  city,
  country,
  price,
  images,
  rating,
  reviewCount,
}: PropertyCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkFavorite();
  }, [id]);

  const checkFavorite = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

    const { data } = await supabase
      .from("favorites")
      .select("id")
      .eq("property_id", id)
      .eq("user_id", session.user.id)
      .maybeSingle();

    setIsFavorite(!!data);
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      toast({
        title: "Необходима авторизация",
        description: "Войдите, чтобы добавлять в избранное",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      if (isFavorite) {
        await supabase
          .from("favorites")
          .delete()
          .eq("property_id", id)
          .eq("user_id", session.user.id);
        setIsFavorite(false);
        toast({
          title: "Удалено из избранного",
        });
      } else {
        await supabase.from("favorites").insert({
          property_id: id,
          user_id: session.user.id,
        });
        setIsFavorite(true);
        toast({
          title: "Добавлено в избранное",
        });
      }
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить избранное",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <Link to={`/property/${id}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={images[0] || "/placeholder.svg"}
            alt={title}
            className="object-cover w-full h-full hover:scale-110 transition-transform duration-300"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 bg-background/80 hover:bg-background"
            onClick={toggleFavorite}
            disabled={isLoading}
          >
            <Heart
              className={`h-5 w-5 ${
                isFavorite ? "fill-primary text-primary" : ""
              }`}
            />
          </Button>
        </div>
        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-lg line-clamp-1">{title}</h3>
              {rating && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-primary text-primary" />
                  <span className="font-medium">{rating.toFixed(1)}</span>
                  {reviewCount && (
                    <span className="text-muted-foreground text-sm">
                      ({reviewCount})
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="h-4 w-4 mr-1" />
              {city}, {country}
            </div>
            <div className="pt-2">
              <span className="font-bold text-lg">${price}</span>
              <span className="text-muted-foreground"> / ночь</span>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
};

export default PropertyCard;