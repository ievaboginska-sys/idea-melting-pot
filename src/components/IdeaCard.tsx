import Link from "next/link";
import { DeleteIdeaButton } from "@/components/DeleteIdeaButton";
import { EMOJIS, formatDate, type IdeaStats } from "@/lib/ideas";

type Props = {
  idea: IdeaStats;
  currentUserId: string;
};

export function IdeaCard({ idea, currentUserId }: Props) {
  const isOwner = idea.user_id === currentUserId;

  return (
    <article className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-bold break-words">{idea.title}</h2>
        {isOwner && (
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href={`/ideas/${idea.id}/edit`}
              className="text-sm text-orange-600 hover:underline"
            >
              Edit
            </Link>
            <DeleteIdeaButton id={idea.id} />
          </div>
        )}
      </div>
      <p className="mt-1 text-xs text-gray-500">
        {idea.author_email} · {formatDate(idea.created_at)}
      </p>
      <p className="mt-3 whitespace-pre-wrap break-words text-gray-800">
        {idea.description}
      </p>
      {/* Phase 4 turns these into toggle buttons. */}
      <div className="mt-4 flex flex-wrap gap-2">
        {EMOJIS.map((e) => (
          <span
            key={e.key}
            title={e.label}
            className="rounded-full border border-gray-200 px-3 py-1 text-sm"
          >
            {e.icon} {idea[`${e.key}_count`]}
          </span>
        ))}
      </div>
    </article>
  );
}
