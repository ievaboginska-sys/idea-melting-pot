import { toggleReaction } from "@/app/ideas/reactions";
import { EMOJIS, type IdeaStats } from "@/lib/ideas";

type Props = {
  idea: IdeaStats;
  isOwner: boolean;
  myEmojis: string[]; // emojis the current user gave this idea
};

export function ReactionButtons({ idea, isOwner, myEmojis }: Props) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {EMOJIS.map((e) => {
        const count = idea[`${e.key}_count`];
        const active = myEmojis.includes(e.key);
        return (
          <form key={e.key} action={toggleReaction}>
            <input type="hidden" name="idea_id" value={idea.id} />
            <input type="hidden" name="emoji" value={e.key} />
            <button
              disabled={isOwner}
              title={isOwner ? "You can't react to your own idea" : e.label}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                active
                  ? "border-orange-500 bg-orange-100 font-semibold"
                  : "border-gray-200 bg-white hover:border-orange-300"
              } disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-gray-200`}
            >
              {e.icon} <span className="hidden sm:inline">{e.label}</span> {count}
            </button>
          </form>
        );
      })}
    </div>
  );
}
