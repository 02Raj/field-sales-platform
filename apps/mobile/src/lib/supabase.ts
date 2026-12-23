import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBeatlineClient } from "@beatline/supabase-client";

export const supabase = createBeatlineClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  AsyncStorage,
);
