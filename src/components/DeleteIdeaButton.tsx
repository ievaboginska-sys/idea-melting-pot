"use client";

import { deleteIdea } from "@/app/ideas/actions";

export function DeleteIdeaButton({ id }: { id: string }) {
  return (
    <form
      action={deleteIdea}
      onSubmit={(e) => {
        if (!confirm("Delete this idea? This can't be undone.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="text-sm text-red-600 hover:underline">Delete</button>
    </form>
  );
}
