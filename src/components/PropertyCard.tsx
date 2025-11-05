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
    <div className="group relative">
      {/* Gradient Glow Effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 rounded-2xl opacity-0 group-hover:opacity-30 blur transition duration-500"></div>
      
      <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white">
        <Link to={`/property/${id}`}>
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={images[0] || "/placeholder.svg"}
              alt={title}
              className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
            />
            {/* Gradient Overlay on Hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full shadow-lg hover:scale-110 transition-all duration-300"
              onClick={toggleFavorite}
              disabled={isLoading}
            >
              <Heart
                className={`h-5 w-5 transition-all duration-300 ${
                  isFavorite 
                    ? "fill-pink-500 text-pink-500 scale-110" 
                    : "text-gray-600 hover:text-pink-500"
                }`}
              />
            </Button>
          </div>
          <CardContent className="p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-lg line-clamp-1 text-gray-900 group-hover:text-purple-600 transition-colors">
                  {title}
                </h3>
                {rating && (
                  <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-50 to-amber-50 px-2 py-1 rounded-lg">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-bold text-sm text-gray-800">{rating.toFixed(1)}</span>
                    {reviewCount && (
                      <span className="text-gray-500 text-xs">
                        ({reviewCount})
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center text-gray-600 text-sm">
                <MapPin className="h-4 w-4 mr-1 text-purple-500" />
                <span className="font-medium">{city}, {country}</span>
              </div>
              <div className="pt-2 flex items-baseline gap-1">
                <span className="font-bold text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  ${price}
                </span>
                <span className="text-gray-500 font-medium">/ ночь</span>
              </div>
            </div>
          </CardContent>
        </Link>
      </Card>
    </div>
  );
};

export default PropertyCard;