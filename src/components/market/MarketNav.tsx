import { Link } from "@tanstack/react-router";
import { SECTIONS } from "@/lib/market";

export function MarketNav() {
  return (
    <nav aria-label="أقسام المتجر" className="flex flex-wrap justify-center gap-2">
      <Link to="/market" activeOptions={{ exact: true }}
        className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground hover:text-primary data-[status=active]:border-primary data-[status=active]:text-primary">
        كل الأقسام
      </Link>
      {SECTIONS.map((s) => (
        <Link key={s.key} to="/market/$section" params={{ section: s.slug }}
          className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground hover:text-primary data-[status=active]:border-primary data-[status=active]:text-primary">
          <span dir="ltr" className="tracking-wider">{s.en}</span> · {s.ar}
        </Link>
      ))}
    </nav>
  );
}
