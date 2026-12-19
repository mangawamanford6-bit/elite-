import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = "https://wejfltifadjqabyzxizo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_yZKj6BV948h7dTFv9zO1PQ_GyQtC5YH";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);