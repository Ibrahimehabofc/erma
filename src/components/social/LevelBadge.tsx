import { useQuery } from "@tanstack/react-query";
import { levelsQuery } from "@/lib/social";

/** Each of the 21 levels gets its own colour; stars, diamonds and crowns differ in shape too. */
export function LevelBadge({ level, size = "sm" }: { level: number; size?: "sm" | "lg" }) {
  const { data: levels = [] } = useQuery(levelsQuery);
  const l = levels.find((x) => x.level === level);
  const tier = level <= 3 ? "star" : level <= 6 ? "diamond" : "crown";
  const hue = tier === "star" ? 70 + level * 12 : tier === "diamond" ? 190 + (level - 4) * 25 : 300 + (level - 7) * 22;
  return (
    <span
      className={`level-badge level-${tier} inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-bold ${size === "lg" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[11px]"}`}
      style={{ "--lvl-hue": String(hue % 360) } as React.CSSProperties}
      title={l?.name ?? `المستوى ${level}`}
    >
      <span aria-hidden>{l?.icon ?? "⭐"}</span>
      <span>{l?.name ?? level}</span>
    </span>
  );
}
