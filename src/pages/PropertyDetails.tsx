import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, Users, Bed, Bath, Star, Loader2, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface Property {
  id: string;
  title: string;
  description: string;
  property_type: string;
  price_per_night: number;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  address: string;
  city: string;
  country: string;
  amenities: string[];
  images: string[];
}

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const { data, error: queryError } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .single();

      if (queryError) throw queryError;
      setProperty(data);
    } catch (err: any) {
      console.error("Error fetching property:", err);
      let errorMessage = "Не удалось загрузить объект";
      
      if (err?.message?.includes("fetch") || err?.message?.includes("network") || err?.code === "ECONNREFUSED") {
        errorMessage = "Ошибка подключения. Проверьте интернет-соединение или настройки VPN.";
      } else if (err?.message?.includes("SUPABASE_URL") || err?.message?.includes("VITE_SUPABASE")) {
        errorMessage = "Не настроены переменные окружения. Проверьте конфигурацию приложения.";
      } else if (err?.message?.includes("Invalid API key") || err?.message?.includes("API key") || err?.code === "PGRST301") {
        errorMessage = "Ошибка конфигурации. Проверьте настройки подключения.";
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      toast({
        title: "Ошибка",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      toast({
        title: "Необходима авторизация",
        description: "Войдите, чтобы забронировать",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    if (!checkIn || !checkOut) {
      toast({
        title: "Заполните даты",
        description: "Выберите даты заезда и выезда",
        variant: "destructive",
      });
      return;
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil(
      (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (nights <= 0) {
      toast({
        title: "Неверные даты",
        description: "Дата выезда должна быть позже даты заезда",
        variant: "destructive",
      });
      return;
    }

    const totalPrice = nights * Number(property?.price_per_night);

    try {
      const { error } = await supabase.from("bookings").insert({
        property_id: id,
        guest_id: session.user.id,
        check_in: checkIn,
        check_out: checkOut,
        guests: guests,
        total_price: totalPrice,
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: "Бронирование успешно!",
        description: `Общая стоимость: $${totalPrice}`,
      });
      navigate("/profile");
    } catch (error: any) {
      toast({
        title: "Ошибка бронирования",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Объект не найден</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {property.images.slice(0, 4).map((image, index) => (
                <img
                  key={index}
                  src={image || "/placeholder.svg"}
                  alt={`${property.title} ${index + 1}`}
                  className={`rounded-lg object-cover ${
                    index === 0 ? "col-span-2 h-96" : "h-48"
                  } w-full`}
                />
              ))}
            </div>

            <div>
              <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
              <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {property.city}, {property.country}
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  {property.max_guests} гостей
                </div>
                <div className="flex items-center">
                  <Bed className="h-4 w-4 mr-1" />
                  {property.bedrooms} спален
                </div>
                <div className="flex items-center">
                  <Bath className="h-4 w-4 mr-1" />
                  {property.bathrooms} ванных
                </div>
              </div>
            </div>

            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4">Описание</h2>
                <p className="text-muted-foreground">{property.description}</p>
              </CardContent>
            </Card>

            {property.amenities && property.amenities.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-xl font-semibold mb-4">Удобства</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {property.amenities.map((amenity, index) => (
                      <div key={index} className="text-muted-foreground">
                        • {amenity}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="pt-6 space-y-6">
                <div>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-3xl font-bold">
                      ${property.price_per_night}
                    </span>
                    <span className="text-muted-foreground">/ ночь</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="check-in">Заезд</Label>
                    <Input
                      id="check-in"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="check-out">Выезд</Label>
                    <Input
                      id="check-out"
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split("T")[0]}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guests">Количество гостей</Label>
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      max={property.max_guests}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                    />
                  </div>
                </div>

                <Button onClick={handleBooking} className="w-full" size="lg">
                  <Calendar className="h-5 w-5 mr-2" />
                  Забронировать
                </Button>

                <p className="text-sm text-center text-muted-foreground">
                  Оплата не требуется
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;