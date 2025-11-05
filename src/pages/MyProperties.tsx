import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

interface Property {
  id: string;
  title: string;
  city: string;
  country: string;
  price_per_night: number;
  images: string[];
}

const MyProperties = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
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
    fetchProperties();
  };

  const fetchProperties = async () => {
    setError(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error: queryError } = await supabase
        .from("properties")
        .select("*")
        .eq("host_id", session.user.id)
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;
      setProperties(data || []);
    } catch (err: any) {
      console.error("Error fetching properties:", err);
      let errorMessage = "Не удалось загрузить объявления";
      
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Мои объявления</h1>
          <Button>
            <Plus className="h-5 w-5 mr-2" />
            Добавить объявление
          </Button>
        </div>

        {error ? (
          <div className="max-w-2xl mx-auto mb-8">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Ошибка</AlertTitle>
              <AlertDescription className="mt-2">
                {error}
                <div className="mt-4">
                  <Button onClick={fetchProperties} variant="outline" size="sm">
                    Попробовать снова
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground mb-4">
              У вас пока нет объявлений
            </p>
            <Button>
              <Plus className="h-5 w-5 mr-2" />
              Создать первое объявление
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                id={property.id}
                title={property.title}
                city={property.city}
                country={property.country}
                price={Number(property.price_per_night)}
                images={property.images || ["/placeholder.svg"]}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProperties;