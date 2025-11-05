import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto">
      <div className="relative group">
        {/* Gradient Border Effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-2xl opacity-30 group-hover:opacity-50 blur transition duration-300"></div>
        
        <div className="relative flex flex-col md:flex-row gap-3 p-3 bg-white rounded-2xl shadow-2xl">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Куда вы хотите поехать? 🌍"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 text-lg border-0 bg-gray-50 focus:bg-white transition-colors rounded-xl pl-5"
            />
          </div>
          <Button 
            type="submit" 
            size="lg" 
            className="h-14 px-8 text-lg bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 hover:from-pink-700 hover:via-purple-700 hover:to-blue-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 font-semibold"
          >
            <Search className="h-5 w-5 mr-2" />
            Найти
          </Button>
        </div>
      </div>
      
      {/* Popular Destinations Quick Links */}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => { setSearchQuery("Париж"); onSearch("Париж"); }}
          className="px-4 py-2 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          Париж 🇫🇷
        </button>
        <button
          type="button"
          onClick={() => { setSearchQuery("Токио"); onSearch("Токио"); }}
          className="px-4 py-2 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          Токио 🇯🇵
        </button>
        <button
          type="button"
          onClick={() => { setSearchQuery("Нью-Йорк"); onSearch("Нью-Йорк"); }}
          className="px-4 py-2 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          Нью-Йорк 🇺🇸
        </button>
        <button
          type="button"
          onClick={() => { setSearchQuery("Барселона"); onSearch("Барселона"); }}
          className="px-4 py-2 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          Барселона 🇪🇸
        </button>
      </div>
    </form>
  );
};

export default SearchBar;