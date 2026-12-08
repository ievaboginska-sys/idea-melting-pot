import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Create a new client per request/function call – never store it globally.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component – safe to ignore,
            // the proxy refreshes the session.
          }
        },
      },
    },
  );
}

// Verified current user (getClaims checks the JWT signature), or null.
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;
  return { id: claims.sub as string, email: (claims.email as string) ?? "" };
}
