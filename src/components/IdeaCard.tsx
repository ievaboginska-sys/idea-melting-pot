import Link from "next/link";
import { DeleteIdeaButton } from "@/components/DeleteIdeaButton";
import { ReactionButtons } from "@/components/ReactionButtons";
import { formatDate, type IdeaStats } from "@/lib/ideas";

type Props = {
  idea: IdeaStats;
  currentUserId: string;
  myEmojis: string[];
  rank?: number;
};

export function IdeaCard({ idea, currentUserId, myEmojis, rank }: Props) {
  const isOwner = idea.user_id === currentUserId;

  return (
    <article className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-bold break-words">
          {rank !== undefined && <span className="mr-2 text-orange-500">#{rank}</span>}
          {idea.title}
        </h2>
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
      <ReactionButtons idea={idea} isOwner={isOwner} myEmojis={myEmojis} />
    </article>
  );
}
