import Link from "next/link";
import { createIdea } from "@/app/ideas/actions";
import { IdeaCard } from "@/components/IdeaCard";
import { IdeaForm } from "@/components/IdeaForm";
import { formatDate, type IdeaPreview, type IdeaStats } from "@/lib/ideas";
import { getMyReactions } from "@/lib/reactions";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export default async function Home() {
  const user = await getCurrentUser();
  const supabase = await createClient();

  if (!user) {
    const { data, error } = await supabase.rpc("idea_previews");
    const previews = (data ?? []) as IdeaPreview[];

    return (
      <section className="flex flex-col gap-4">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold">No idea is too crazy.</h1>
          <p className="mt-2 text-gray-600">
            <Link href="/login" className="font-medium text-orange-600 hover:underline">
              Log in
            </Link>{" "}
            or{" "}
            <Link href="/signup" className="font-medium text-orange-600 hover:underline">
              sign up
            </Link>{" "}
            to read full ideas, react and share your own.
          </p>
        </div>
        {error && <p className="text-red-700">Could not load ideas: {error.message}</p>}
        {previews.length === 0 && !error && (
          <p className="text-center text-gray-500">No ideas yet.</p>
        )}
        {previews.map((p) => (
          <article
            key={p.id}
            className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-bold break-words">{p.title}</h2>
            <p className="mt-1 text-xs text-gray-500">{formatDate(p.created_at)}</p>
            <p className="mt-3 break-words text-gray-600">{p.preview}</p>
            <Link
              href="/login"
              className="mt-3 inline-block text-sm font-medium text-orange-600 hover:underline"
            >
              Log in to read more →
            </Link>
          </article>
        ))}
      </section>
    );
  }

  const { data, error } = await supabase
    .from("idea_stats")
    .select("*")
    .order("created_at", { ascending: false });
  const ideas = (data ?? []) as IdeaStats[];
  const myReactions = await getMyReactions(supabase, user.id);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold">Drop an idea into the pot 🫕</h1>
      <IdeaForm action={createIdea} submitLabel="Share idea" />
      {error && <p className="text-red-700">Could not load ideas: {error.message}</p>}
      {ideas.length === 0 && !error && (
        <p className="text-center text-gray-500">No ideas yet – be the first!</p>
      )}
      {ideas.map((idea) => (
        <IdeaCard
          key={idea.id}
          idea={idea}
          currentUserId={user.id}
          myEmojis={myReactions[idea.id] ?? []}
        />
      ))}
    </section>
  );
}
