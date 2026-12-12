import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search } from "lucide-react";
import { artworksQuery, filterArtworks } from "@/lib/artworks";
import { SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import logo from "@/assets/erma-logo.png.asset.json";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ q: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(artworksQuery),
  head: () => ({
    meta: [
      { title: "إرما | معرض الأعمال الفنية" },
      { name: "description", content: "تصفّح مجموعة إرما من الأعمال الفنية وابحث بالاسم أو الرقم التعريفي." },
      { property: "og:title", content: "إرما | معرض الأعمال الفنية" },
      { property: "og:description", content: "تصفّح مجموعة إرما من الأعمال الفنية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <p className="p-10 text-center">تعذّر تحميل الأعمال الفنية.</p>,
  notFoundComponent: () => <p className="p-10 text-center">غير موجود.</p>,
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(artworksQuery);
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const list = filterArtworks(data, q);

  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 text-center">
        <img src={logo.url} alt="شعار إرما" width={176} height={176} className="mx-auto mb-6 size-36 rounded-3xl shadow-gold sm:size-44" />
        <p className="mb-3 text-sm tracking-[0.3em] text-primary">معرض فني عام</p>
        <h1 className="font-display text-5xl font-bold leading-tight sm:text-7xl">
          <span className="text-gold">إرما</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          مساحة فاخرة لاكتشاف الأعمال الفنية وتأمّل تفاصيلها.
        </p>
        <div className="relative mx-auto mt-8 max-w-lg">
          <Search className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-primary" />
          <Input
            value={q}
            onChange={(e) =>
              navigate({ to: ".", search: e.target.value ? { q: e.target.value } : {}, replace: true })
            }
            placeholder="ابحث باسم العمل أو رقمه التعريفي"
            aria-label="بحث"
            className="h-12 rounded-full bg-card/70 pr-12 text-base"
          />
        </div>
      </section>
      <main className="mx-auto max-w-6xl px-4 pb-20">
        {list.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            {data.length === 0 ? "لا توجد أعمال فنية بعد." : "لا توجد نتائج مطابقة لبحثك."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a, i) => (
              <article key={a.id} className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:shadow-gold">
                <div className="aspect-[4/5] overflow-hidden bg-muted">
                  {a.image_url ? (
                    <img
                      src={a.image_url}
                      alt={a.name}
                      loading={i < 3 ? "eager" : "lazy"}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">بدون صورة</div>
                  )}
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <h2 className="truncate font-display text-2xl font-bold">{a.name}</h2>
                    <span className="shrink-0 rounded-full border border-primary/40 px-3 py-0.5 text-xs text-primary" dir="ltr">
                      {a.code}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{a.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        © إرما — جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
