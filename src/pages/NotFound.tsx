import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
            404
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 font-light">
            Страница не найдена
          </p>
          <p className="text-sm text-gray-500">
            Маршрут: {location.pathname}
          </p>
        </div>
        <Button 
          onClick={() => navigate("/")} 
          size="lg"
          className="bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 hover:opacity-90"
        >
          <Home className="h-5 w-5 mr-2" />
          Вернуться на главную
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
