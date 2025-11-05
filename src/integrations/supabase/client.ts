import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Валидация переменных окружения
if (!SUPABASE_URL) {
  throw new Error(
    'Отсутствует переменная окружения VITE_SUPABASE_URL. ' +
    'Пожалуйста, создайте файл .env в корне проекта и добавьте VITE_SUPABASE_URL=your_supabase_url'
  );
}

if (!SUPABASE_PUBLISHABLE_KEY) {
  throw new Error(
    'Отсутствует переменная окружения VITE_SUPABASE_PUBLISHABLE_KEY. ' +
    'Пожалуйста, создайте файл .env в корне проекта и добавьте VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key'
  );
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});