"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DESCRIPTION_MAX, TITLE_MAX } from "@/lib/ideas";

export type IdeaFormState = {
  error: string;
  title: string;
  description: string;
};

function readIdea(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  let error = "";
  if (!title || !description) error = "Title and description are required.";
  else if (title.length > TITLE_MAX)
    error = `Title can be at most ${TITLE_MAX} characters.`;
  else if (description.length > DESCRIPTION_MAX)
    error = `Description can be at most ${DESCRIPTION_MAX} characters.`;
  return { title, description, error };
}

export async function createIdea(
  _prev: IdeaFormState,
  formData: FormData,
): Promise<IdeaFormState> {
  const { title, description, error } = readIdea(formData);
  if (error) return { error, title, description };

  const supabase = await createClient();
  // user_id and author_email are set by the DB trigger.
  const { error: dbError } = await supabase
    .from("ideas")
    .insert({ title, description });
  if (dbError) return { error: dbError.message, title, description };

  revalidatePath("/");
  return { error: "", title: "", description: "" };
}

export async function updateIdea(
  _prev: IdeaFormState,
  formData: FormData,
): Promise<IdeaFormState> {
  const id = String(formData.get("id") ?? "");
  const { title, description, error } = readIdea(formData);
  if (error) return { error, title, description };

  const supabase = await createClient();
  // RLS only lets the owner update; 0 rows back = not yours / not found.
  const { data, error: dbError } = await supabase
    .from("ideas")
    .update({ title, description })
    .eq("id", id)
    .select("id");
  if (dbError) return { error: dbError.message, title, description };
  if (!data?.length)
    return { error: "You can only edit your own ideas.", title, description };

  revalidatePath("/");
  revalidatePath("/leaderboard");
  redirect("/");
}

export async function deleteIdea(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  // RLS only lets the owner delete.
  await supabase.from("ideas").delete().eq("id", id);
  revalidatePath("/");
  revalidatePath("/leaderboard");
}
