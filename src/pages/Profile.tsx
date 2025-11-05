import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Calendar, MapPin, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Booking {
  id: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  properties: {
    title: string;
    city: string;
    country: string;
    images: string[];
  };
}

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    fetchBookings();
  };

  const fetchBookings = async () => {
    setError(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error: queryError } = await supabase
        .from("bookings")
        .select(
          `
          *,
          properties (
            title,
            city,
            country,
            images
          )
        `
        )
        .eq("guest_id", session.user.id)
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;
      setBookings(data || []);
    } catch (err: any) {
      console.error("Error fetching bookings:", err);
      let errorMessage = "Не удалось загрузить бронирования";
      
      if (err?.message?.includes("fetch") || err?.message?.includes("network") || err?.code === "ECONNREFUSED") {
        errorMessage = "Ошибка подключения. Проверьте интернет-соединение или настройки VPN.";
      } else if (err?.message?.includes("SUPABASE_URL") || err?.message?.includes("VITE_SUPABASE")) {
        errorMessage = "Не настроены переменные окружения. Проверьте конфигурацию приложения.";
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast({
        title: "Ошибка",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500";
      case "confirmed":
        return "bg-green-500";
      case "completed":
        return "bg-blue-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Ожидает";
      case "confirmed":
        return "Подтверждено";
      case "completed":
        return "Завершено";
      case "cancelled":
        return "Отменено";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Мой профиль</h1>

        <Tabs defaultValue="bookings">
          <TabsList>
            <TabsTrigger value="bookings">Мои бронирования</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="space-y-4 mt-6">
            {error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Ошибка</AlertTitle>
                <AlertDescription className="mt-2">
                  {error}
                  <div className="mt-4">
                    <Button onClick={fetchBookings} variant="outline" size="sm">
                      Попробовать снова
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            ) : loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : bookings.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    У вас пока нет бронирований
                  </p>
                </CardContent>
              </Card>
            ) : (
              bookings.map((booking) => (
                <Card key={booking.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle>{booking.properties.title}</CardTitle>
                      <Badge className={getStatusColor(booking.status)}>
                        {getStatusText(booking.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <img
                          src={
                            booking.properties.images[0] || "/placeholder.svg"
                          }
                          alt={booking.properties.title}
                          className="rounded-lg w-full h-48 object-cover"
                        />
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {booking.properties.city}, {booking.properties.country}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>
                            {new Date(booking.check_in).toLocaleDateString(
                              "ru-RU"
                            )}{" "}
                            -{" "}
                            {new Date(booking.check_out).toLocaleDateString(
                              "ru-RU"
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Гостей:</span>{" "}
                          {booking.guests}
                        </div>
                        <div className="pt-2 border-t">
                          <span className="text-lg font-bold">
                            Итого: ${booking.total_price}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;