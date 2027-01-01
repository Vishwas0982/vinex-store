import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://acbovlzjbkpdwqkjifxx.supabase.co";
const supabasePublishableKey = "sb_publishable_cS7NTuc9x8Xg-IgmbXh3Rg_xWJxQNDD";

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);