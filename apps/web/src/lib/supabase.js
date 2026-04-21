import { createClient } from "@supabase/supabase-js";

let client = null;

async function loadRuntimeConfig() {
  const response = await fetch("/api/public-config", { credentials: "omit" });
  if (!response.ok) {
    throw new Error("Failed to load runtime config");
  }
  return response.json();
}

export async function getSupabase() {
  if (client) return client;

  let url = import.meta.env.VITE_SUPABASE_URL;
  let anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    const runtime = await loadRuntimeConfig();
    url = runtime.supabaseUrl;
    anonKey = runtime.supabaseAnonKey;
  }

  if (!url || !anonKey) {
    throw new Error("Missing Supabase configuration");
  }

  client = createClient(url, anonKey);
  return client;
}
