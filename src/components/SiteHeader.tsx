import { Link } from "@tanstack/react-router";
import logo from "@/assets/erma-logo.png.asset.json";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-3 font-display text-3xl font-bold text-gold tracking-wide">
          <img src={logo.url} alt="شعار ERMA" width={44} height={44} className="size-11 shrink-0 rounded-xl" />
          ERMA
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-primary">الرئيسية</Link>
          <Link to="/admin" className="rounded-full border border-primary/40 px-4 py-1.5 text-primary hover:bg-primary/10">
            لوحة التحكم
          </Link>
        </nav>
      </div>
    </header>
  );
}
