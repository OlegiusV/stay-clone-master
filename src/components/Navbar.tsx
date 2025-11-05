import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Home, Heart, User, Menu, LogOut, Building } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200/50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-lg opacity-0 group-hover:opacity-100 blur transition-opacity"></div>
              <Home className="relative h-8 w-8 text-purple-600 group-hover:text-purple-700 transition-colors" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              StayHub
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {session ? (
              <>
                <Button 
                  variant="ghost" 
                  asChild 
                  className="hidden md:flex hover:bg-purple-50 transition-colors"
                >
                  <Link to="/favorites">
                    <Heart className="h-5 w-5 mr-2 text-pink-600" />
                    Избранное
                  </Link>
                </Button>
                <Button 
                  variant="ghost" 
                  asChild 
                  className="hidden md:flex hover:bg-purple-50 transition-colors"
                >
                  <Link to="/my-properties">
                    <Building className="h-5 w-5 mr-2 text-blue-600" />
                    Мои объявления
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon"
                      className="rounded-full border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 transition-all"
                    >
                      <Menu className="h-5 w-5 text-purple-600" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild className="md:hidden">
                      <Link to="/favorites">
                        <Heart className="h-4 w-4 mr-2 text-pink-600" />
                        Избранное
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="md:hidden">
                      <Link to="/my-properties">
                        <Building className="h-4 w-4 mr-2 text-blue-600" />
                        Мои объявления
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/profile">
                        <User className="h-4 w-4 mr-2 text-purple-600" />
                        Профиль
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2 text-gray-600" />
                      Выйти
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button 
                asChild
                className="bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 hover:from-pink-700 hover:via-purple-700 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6"
              >
                <Link to="/auth">Войти</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;