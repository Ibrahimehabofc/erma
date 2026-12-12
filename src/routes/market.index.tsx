import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SECTIONS, listingsQuery } from "@/lib/market";
import { SiteHeader } from "@/components/SiteHeader";
import { sectionImages } from "@/components/market/sectionImages";

export const Route = createFileRoute("/market/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(listingsQuery()),
  head: () => ({
    meta: [
      { title: "ERMA MARKET | ERMA" },
      { name: "description", content: "ERMA MARKET: متجر الأرقام، سوق الأراضي، المزادات والممتلكات في ERMA." },
      { property: "og:title", content: "ERMA MARKET" },
      { property: "og:description", content: "تصفّح الأرقام والأراضي والمزادات والممتلكات المعروضة في ERMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <p className="p-10 text-center">تعذّر تحميل المتجر.</p>,
  notFoundComponent: () => <p className="p-10 text-center">غير موجود.</p>,
  component: Market,
});

function Market() {
  const { data } = useSuspenseQuery(listingsQuery());
  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 text-center">
        <p className="mb-3 text-sm tracking-[0.4em] text-primary" dir="ltr">OFFICIAL MARKETPLACE</p>
        <h1 className="font-display text-5xl font-bold leading-tight sm:text-7xl"><span className="text-gold" dir="ltr">ERMA MARKET</span></h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">السوق الرسمي للبيع والشراء: أرقام العضوية، الأراضي، المزادات والممتلكات.</p>
      </section>
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 pb-20 sm:grid-cols-2">
        {SECTIONS.map((s, i) => {
          const count = data.filter((l) => l.section === s.key).length;
          return (
            <Link key={s.key} to="/market/$section" params={{ section: s.slug }}
              className="group relative block overflow-hidden rounded-3xl border border-border bg-card transition hover:shadow-gold">
              <img src={sectionImages[s.key]} alt={s.ar} width={1200} height={800} loading={i < 2 ? "eager" : "lazy"}
                className="aspect-[3/2] w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <h2 className="font-display text-3xl font-bold text-gold sm:text-4xl" dir="ltr">{s.en}</h2>
                <p className="mt-1 text-xl font-bold">{s.ar}</p>
                <p className="mt-2 text-sm text-muted-foreground">{s.blurb}</p>
                <p className="mt-3 inline-block rounded-full border border-primary/40 px-3 py-0.5 text-xs text-primary">
                  {count === 0 ? "لا توجد إعلانات بعد" : `عدد الإعلانات: ${count}`}
                </p>
              </div>
            </Link>
          );
        })}
      </main>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">© ERMA — جميع الحقوق محفوظة</footer>
    </div>
  );
}
