import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

declare const process: {
  env?: Record<string, string | undefined>;
};

let client: SupabaseClient | undefined;
const memoryStorage = new Map<string, string>();

export function getSupabaseClient(): SupabaseClient {
  if (client) {
    return client;
  }

  const supabaseUrl = getRuntimeSupabaseUrl();
  const supabaseAnonKey = process.env?.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase public configuration. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.");
  }

  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: false,
      persistSession: true,
      storage: createSafeSupabaseStorage()
    }
  });

  return client;
}

function getRuntimeSupabaseUrl(): string | undefined {
  const androidUrl = process.env?.EXPO_PUBLIC_SUPABASE_ANDROID_URL;

  if (Platform.OS === "android" && androidUrl) {
    return androidUrl;
  }

  const configuredUrl = process.env?.EXPO_PUBLIC_SUPABASE_URL;

  if (!configuredUrl || Platform.OS !== "android") {
    return configuredUrl;
  }

  try {
    const url = new URL(configuredUrl);

    if (url.hostname === "127.0.0.1" || url.hostname === "localhost") {
      url.hostname = "10.0.2.2";
      return url.toString();
    }
  } catch {
    return configuredUrl;
  }

  return configuredUrl;
}

function createSafeSupabaseStorage() {
  return {
    async getItem(key: string): Promise<string | null> {
      try {
        const value = await AsyncStorage.getItem(key);
        return value ?? memoryStorage.get(key) ?? null;
      } catch {
        return memoryStorage.get(key) ?? null;
      }
    },

    async setItem(key: string, value: string): Promise<void> {
      memoryStorage.set(key, value);

      try {
        await AsyncStorage.setItem(key, value);
      } catch {
        // Native AsyncStorage can be unavailable in some Expo runtimes.
      }
    },

    async removeItem(key: string): Promise<void> {
      memoryStorage.delete(key);

      try {
        await AsyncStorage.removeItem(key);
      } catch {
        // Native AsyncStorage can be unavailable in some Expo runtimes.
      }
    }
  };
}
