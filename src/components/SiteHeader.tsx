import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import logo from "@/assets/erma-logo.png.asset.json";
import { useAuth } from "@/hooks/use-auth";
import { conversationsQuery } from "@/lib/social";

export function SiteHeader() {
  const { userId } = useAuth();
  const { data: convs = [] } = useQuery({ ...conversationsQuery(userId ?? ""), enabled: userId !== null, refetchInterval: 30_000 });
  const unread = convs.reduce((s, c) => s + c.unread, 0);
  const item = "whitespace-nowrap rounded-full px-3 py-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary";
  const active = { className: `${item} bg-primary/15 text-primary` };
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl text-gold tracking-wide">
          <img src={logo.url} alt="شعار ERMA" width={44} height={44} className="size-11 shrink-0 rounded-xl" />
          ERMA
        </Link>
        <nav className="flex items-center gap-2 text-xs sm:gap-4 sm:text-sm">
          <Link to="/" className="hidden text-muted-foreground hover:text-primary sm:inline">الرئيسية</Link>
          <Link to="/government" className="hidden whitespace-nowrap text-muted-foreground hover:text-primary sm:inline">نظام الدولة</Link>
          <Link to="/market" className="whitespace-nowrap font-bold tracking-wide text-primary hover:text-gold-glow" dir="ltr">ERMA MARKET</Link>
          <Link to="/admin" className="whitespace-nowrap rounded-full border border-primary/40 px-3 py-1.5 text-primary hover:bg-primary/10 sm:px-4">
            لوحة التحكم
          </Link>
        </nav>
      </div>
      <nav aria-label="أقسام الأعضاء" className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2 text-xs sm:text-sm">
          <Link to="/me" className={item} activeProps={active}>👤 حسابي</Link>
          <Link to="/gifts" className={item} activeProps={active}>🎁 الهدايا</Link>
          <Link to="/store" className={item} activeProps={active}>🛍️ <span dir="ltr">ERMA Store</span></Link>
          <Link to="/chat" className={item} activeProps={active}>
            💬 الشات
            {unread > 0 && <span className="mr-1 rounded-full bg-destructive px-1.5 text-[10px] font-bold text-white" data-testid="unread-count">{unread}</span>}
          </Link>
        </div>
      </nav>
    </header>
  );
}
