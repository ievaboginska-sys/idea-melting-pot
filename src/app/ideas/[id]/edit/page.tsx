import Link from "next/link";
import { notFound } from "next/navigation";
import { updateIdea } from "@/app/ideas/actions";
import { IdeaForm } from "@/components/IdeaForm";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export default async function EditIdeaPage({
  params,
}: PageProps<"/ideas/[id]/edit">) {
  const { id } = await params;
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data: idea } = await supabase
    .from("ideas")
    .select("id, user_id, title, description")
    .eq("id", id)
    .maybeSingle();

  // Not found, or not the owner -> 404 (RLS also blocks the update itself).
  if (!idea || !user || idea.user_id !== user.id) notFound();

  return (
    <section className="flex flex-col gap-4">
      <Link href="/" className="text-sm text-orange-600 hover:underline">
        ← Back to feed
      </Link>
      <h1 className="text-2xl font-extrabold">Edit idea</h1>
      <IdeaForm
        action={updateIdea}
        ideaId={idea.id}
        initialTitle={idea.title}
        initialDescription={idea.description}
        submitLabel="Save changes"
      />
    </section>
  );
}
