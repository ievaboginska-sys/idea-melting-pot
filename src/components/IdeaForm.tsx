"use client";

import { useActionState } from "react";
import type { IdeaFormState } from "@/app/ideas/actions";
import { DESCRIPTION_MAX, TITLE_MAX } from "@/lib/ideas";

type Props = {
  action: (prev: IdeaFormState, formData: FormData) => Promise<IdeaFormState>;
  ideaId?: string;
  initialTitle?: string;
  initialDescription?: string;
  submitLabel: string;
};

export function IdeaForm({
  action,
  ideaId,
  initialTitle = "",
  initialDescription = "",
  submitLabel,
}: Props) {
  const [state, formAction, pending] = useActionState(action, {
    error: "",
    title: initialTitle,
    description: initialDescription,
  });

  return (
    // key: remount after each result so defaultValue reflects the returned state
    <form
      key={`${state.title}|${state.description}|${state.error}`}
      action={formAction}
      className="flex flex-col gap-3 rounded-2xl border border-orange-200 bg-white p-5 shadow-sm"
    >
      {ideaId && <input type="hidden" name="id" value={ideaId} />}
      <input
        name="title"
        required
        maxLength={TITLE_MAX}
        defaultValue={state.title}
        placeholder="Your idea in one line"
        className="rounded-lg border border-gray-300 px-3 py-2 font-semibold focus:border-orange-500 focus:outline-none"
      />
      <textarea
        name="description"
        required
        maxLength={DESCRIPTION_MAX}
        rows={4}
        defaultValue={state.description}
        placeholder="Describe it. No idea is too crazy."
        className="rounded-lg border border-gray-300 px-3 py-2 focus:border-orange-500 focus:outline-none"
      />
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" aria-live="polite">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="self-end rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
