import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Service-role client used only inside server-side pipeline code
// (registration / transcript / generation route handlers) to write to the
// shared videos/video_materials/quiz_questions tables, which have no
// insert/update RLS policy for regular users. Never import this from a
// Client Component or expose it to the browser.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
