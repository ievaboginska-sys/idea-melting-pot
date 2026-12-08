import { redirect } from "next/navigation";
import { IdeaCard } from "@/components/IdeaCard";
import type { IdeaStats } from "@/lib/ideas";
import { getMyReactions } from "@/lib/reactions";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export default async function LeaderboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login"); // proxy already does this; double safety

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("idea_stats")
    .select("*")
    .gt("fire_count", 0)
    .order("fire_count", { ascending: false })
    .order("created_at", { ascending: false }) // tie -> newest first
    .limit(10);
  const ideas = (data ?? []) as IdeaStats[];
  const myReactions = await getMyReactions(supabase, user.id);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold">🔥 Top 10 – ideas people would build</h1>
      {error && <p className="text-red-700">Could not load leaderboard: {error.message}</p>}
      {ideas.length === 0 && !error && (
        <p className="text-center text-gray-500">No 🔥 yet. Go react to some ideas!</p>
      )}
      {ideas.map((idea, i) => (
        <IdeaCard
          key={idea.id}
          idea={idea}
          rank={i + 1}
          currentUserId={user.id}
          myEmojis={myReactions[idea.id] ?? []}
        />
      ))}
    </section>
  );
}
