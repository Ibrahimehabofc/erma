import { useEffect, useState } from "react";
import { onGiftBurst, type GiftBurst } from "@/lib/gift-burst";

/** Full-screen gift animation with a running combo counter. */
export function GiftOverlay() {
  const [burst, setBurst] = useState<(GiftBurst & { key: number }) | null>(null);
  const [count, setCount] = useState(1);

  useEffect(() => onGiftBurst((b) => setBurst({ ...b, key: Date.now() })), []);

  useEffect(() => {
    if (!burst) return;
    setCount(1);
    const steps = Math.min(burst.quantity, 40);
    let i = 1;
    const tick = setInterval(() => {
      i += 1;
      setCount(i >= steps ? burst.quantity : Math.max(1, Math.round((burst.quantity * i) / steps)));
      if (i >= steps) clearInterval(tick);
    }, 45);
    const done = setTimeout(() => setBurst(null), 3800);
    return () => { clearInterval(tick); clearTimeout(done); };
  }, [burst]);

  if (!burst) return null;
  const copies = Math.min(burst.quantity, 14);
  return (
    <div key={burst.key} className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-background/60" role="status" aria-live="polite">
      {Array.from({ length: copies }, (_, i) => (
        <span key={i} aria-hidden className="gift-float absolute bottom-0 text-4xl"
          style={{ left: `${(i * 37) % 92 + 2}%`, animationDelay: `${(i % 7) * 0.18}s` }}>{burst.emoji}</span>
      ))}
      <div className="gift-pop relative mx-4 rounded-3xl border border-primary/50 bg-card/95 px-8 py-6 text-center shadow-gold">
        <div className="gift-bounce text-7xl" aria-hidden>{burst.emoji}</div>
        <p className="mt-2 font-display text-2xl font-bold text-gold">{burst.name}</p>
        <p className="combo-count font-display text-5xl font-bold text-primary" dir="ltr" data-testid="combo-count">×{count}</p>
        <p className="mt-2 text-sm" dir="auto"><b>{burst.sender}</b> ← <b>{burst.recipient}</b></p>
      </div>
    </div>
  );
}
