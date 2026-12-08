"use server";

import { revalidatePath } from "next/cache";
import { EMOJIS } from "@/lib/ideas";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

// Click once = add, click again = remove.
export async function toggleReaction(formData: FormData) {
  const ideaId = String(formData.get("idea_id") ?? "");
  const emoji = String(formData.get("emoji") ?? "");
  if (!ideaId || !EMOJIS.some((e) => e.key === emoji)) return;

  const user = await getCurrentUser();
  if (!user) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("reactions")
    .select("id")
    .eq("idea_id", ideaId)
    .eq("user_id", user.id)
    .eq("emoji", emoji)
    .maybeSingle();

  if (existing) {
    await supabase.from("reactions").delete().eq("id", existing.id);
  } else {
    // RLS rejects reactions on your own idea; the unique constraint
    // rejects duplicates (e.g. double click) – both are safe to ignore.
    await supabase.from("reactions").insert({ idea_id: ideaId, emoji });
  }

  revalidatePath("/");
  revalidatePath("/leaderboard");
}
