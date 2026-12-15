export type GiftBurst = { emoji: string; name: string; quantity: number; sender: string; recipient: string };

type Listener = (b: GiftBurst) => void;
const listeners = new Set<Listener>();

export function showGiftBurst(b: GiftBurst): void {
  for (const l of listeners) l(b);
}

export function onGiftBurst(l: Listener): () => void {
  listeners.add(l);
  return () => { listeners.delete(l); };
}
