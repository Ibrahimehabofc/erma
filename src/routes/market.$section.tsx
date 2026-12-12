import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search } from "lucide-react";
import { filterListings, listingsQuery, sectionBySlug } from "@/lib/market";
import { SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { ListingCard } from "@/components/market/ListingCard";
import { MarketNav } from "@/components/market/MarketNav";
import { sectionImages } from "@/components/market/sectionImages";

export const Route = createFileRoute("/market/$section")({
  validateSearch: z.object({ q: z.string().optional() }),
  loader: ({ context, params }) => {
    const s = sectionBySlug(params.section);
    if (!s) throw notFound();
    return context.queryClient.ensureQueryData(listingsQuery(s.key));
  },
  head: ({ params }) => {
    const s = sectionBySlug(params.section);
    const title = s ? `${s.en} — ${s.ar} | ERMA MARKET` : "ERMA MARKET";
    const description = s ? s.blurb : "ERMA MARKET";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(s ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  errorComponent: () => <p className="p-10 text-center">تعذّر تحميل الإعلانات.</p>,
  notFoundComponent: () => (
    <div className="p-16 text-center">
      <p className="mb-4">هذا القسم غير موجود.</p>
      <Link to="/market" className="text-primary underline">العودة إلى ERMA MARKET</Link>
    </div>
  ),
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  const s = sectionBySlug(section);
  if (!s) return null;
  return <SectionBody slug={s.slug} />;
}

function SectionBody({ slug }: { slug: string }) {
  const s = sectionBySlug(slug)!;
  const { data } = useSuspenseQuery(listingsQuery(s.key));
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const list = filterListings(data, q);

  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      <section className="relative overflow-hidden border-b border-border">
        <img src={sectionImages[s.key]} alt="" width={1200} height={800} className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/70 to-background/30" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center">
          <p className="mb-2 text-xs tracking-[0.4em] text-primary" dir="ltr">ERMA MARKET</p>
          <h1 className="font-display text-5xl font-bold sm:text-6xl"><span className="text-gold" dir="ltr">{s.en}</span></h1>
          <p className="mt-2 text-2xl font-bold">{s.ar}</p>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">{s.blurb}</p>
          <div className="relative mx-auto mt-6 max-w-lg">
            <Search className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-primary" />
            <Input
              value={q}
              onChange={(e) => navigate({ to: ".", search: e.target.value ? { q: e.target.value } : {}, replace: true })}
              placeholder={s.key === "id" ? "ابحث عن رقم ID معيّن" : "ابحث بالاسم أو الرقم أو الموقع"}
              aria-label="بحث في الإعلانات"
              className="h-12 rounded-full bg-card/80 pr-12 text-base"
            />
          </div>
        </div>
      </section>
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <MarketNav />
        {list.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            {data.length === 0 ? "لا توجد إعلانات في هذا القسم بعد." : "لا توجد نتائج مطابقة لبحثك."}
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((l, i) => <ListingCard key={l.id} listing={l} eager={i < 3} />)}
          </div>
        )}
      </main>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">© ERMA — جميع الحقوق محفوظة</footer>
    </div>
  );
}
