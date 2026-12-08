import { getCurrentUser } from "@/lib/supabase/server";

// Placeholder – the idea feed comes in Phase 3.
export default async function Home() {
  const user = await getCurrentUser();

  return (
    <section className="text-center">
      <h1 className="text-3xl font-extrabold">No idea is too crazy.</h1>
      <p className="mt-2 text-gray-600">
        {user
          ? `You're logged in as ${user.email}.`
          : "Log in to see full ideas and react."}
      </p>
    </section>
  );
}
