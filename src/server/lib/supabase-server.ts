import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { AppError } from "./errors";

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) {
    throw new AppError(
      500,
      "MISCONFIGURED_ENV",
      `Missing environment variable: ${name}`
    );
  }
  return val;
}

export async function createUserClient(
  request: Request
): Promise<SupabaseClient> {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    return createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: CookieOptions;
        }>
      ) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Route handlers or server components where setting cookies is not allowed
        }
      },
    },
  });
}

export async function requireAuth(request: Request): Promise<{
  supabase: SupabaseClient;
  userId: string;
}> {
  const supabase = await createUserClient(request);
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  return { supabase, userId: data.user.id };
}

export function createServiceClient(): SupabaseClient {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
