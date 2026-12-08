import type { SupabaseClient } from "@supabase/supabase-js";

// Map ideaId -> emojis the current user gave it.
export async function getMyReactions(
  supabase: SupabaseClient,
  userId: string,
): Promise<Record<string, string[]>> {
  const { data } = await supabase
    .from("reactions")
    .select("idea_id, emoji")
    .eq("user_id", userId);

  const map: Record<string, string[]> = {};
  for (const r of data ?? []) {
    (map[r.idea_id] ??= []).push(r.emoji);
  }
  return map;
}
