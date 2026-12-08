export const EMOJIS = [
  { key: "fire", icon: "🔥", label: "I'd build this" },
  { key: "exploding_head", icon: "🤯", label: "Crazy" },
  { key: "joy", icon: "😂", label: "Funny" },
  { key: "bulb", icon: "💡", label: "Smart" },
] as const;

export type EmojiKey = (typeof EMOJIS)[number]["key"];

// Row of the idea_stats view.
export type IdeaStats = {
  id: string;
  user_id: string;
  author_email: string;
  title: string;
  description: string;
  created_at: string;
  fire_count: number;
  exploding_head_count: number;
  joy_count: number;
  bulb_count: number;
};

// Row of the idea_previews() function (guests).
export type IdeaPreview = {
  id: string;
  title: string;
  preview: string;
  created_at: string;
};

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 2000;

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
