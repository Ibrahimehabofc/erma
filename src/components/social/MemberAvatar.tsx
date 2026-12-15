import { useQuery } from "@tanstack/react-query";
import { FRAME_STYLES, storeItemsQuery, type Profile } from "@/lib/social";
import { LevelBadge } from "./LevelBadge";

const FRAME_CLASS: Record<string, string> = {
  gold: "frame-gold", purple: "frame-purple", emerald: "frame-emerald", ruby: "frame-ruby",
  ice: "frame-ice", fire: "frame-fire", rainbow: "frame-rainbow", streak: "frame-streak",
};

type P = Pick<Profile, "username" | "avatar_url" | "frame_id" | "avatar_item_id">;

export function MemberAvatar({ member, size = 44, online }: { member: P; size?: number; online?: boolean }) {
  const { data: items = [] } = useQuery(storeItemsQuery);
  const frame = items.find((i) => i.id === member.frame_id);
  const emoji = items.find((i) => i.id === member.avatar_item_id)?.icon;
  const frameClass = frame && FRAME_STYLES.includes(frame.style) ? (FRAME_CLASS[frame.style] ?? "") : "";
  return (
    <span className={`relative inline-block shrink-0 rounded-full p-[3px] ${frameClass || "bg-border"}`} style={{ width: size, height: size }}>
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-muted font-bold text-primary" style={{ fontSize: size * 0.45 }}>
        {member.avatar_url ? (
          <img src={member.avatar_url} alt={member.username} className="h-full w-full object-cover" />
        ) : emoji ? <span aria-hidden>{emoji}</span> : <span aria-hidden>{member.username.slice(0, 1).toUpperCase()}</span>}
      </span>
      {online !== undefined && (
        <span className={`absolute bottom-0 left-0 size-3 rounded-full border-2 border-background ${online ? "bg-online" : "bg-muted-foreground"}`}
          title={online ? "متصل الآن" : "غير متصل"} />
      )}
    </span>
  );
}

type N = Pick<Profile, "username" | "level" | "title_id" | "decoration_id">;

/** Name with decoration, title and level, as shown beside the avatar everywhere. */
export function MemberName({ member, big }: { member: N; big?: boolean }) {
  const { data: items = [] } = useQuery(storeItemsQuery);
  const title = items.find((i) => i.id === member.title_id)?.name;
  const deco = items.find((i) => i.id === member.decoration_id)?.icon;
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <span className={`min-w-0 truncate font-bold ${big ? "text-2xl" : "text-sm"}`} dir="auto">
        {deco && <span aria-hidden>{deco} </span>}{member.username}
      </span>
      <LevelBadge level={member.level} size={big ? "lg" : "sm"} />
      {title && <span className="shrink-0 rounded-full border border-primary/40 px-2 py-0.5 text-[11px] text-primary">{title}</span>}
    </span>
  );
}
