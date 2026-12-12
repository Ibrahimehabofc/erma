import { Link } from "@tanstack/react-router";
import logo from "@/assets/erma-logo.png.asset.json";

export function SiteHeader() {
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
    </header>
  );
}
