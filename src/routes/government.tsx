import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";

const BRANCHES = [
  { en: "LEGISLATIVE", ar: "السلطة التشريعية", body: "البرلمان" },
  { en: "EXECUTIVE", ar: "السلطة التنفيذية", body: "الرئيس والحكومة" },
  { en: "JUDICIAL", ar: "السلطة القضائية", body: "المحاكم" },
  { en: "ADMINISTRATIVE", ar: "الإدارة العامة", body: "الوزارات والمشرفون" },
];

export const Route = createFileRoute("/government")({
  head: () => ({
    meta: [
      { title: "النظام الرسمي للدولة | ERMA" },
      { name: "description", content: "النظام الرسمي لدولة ERMA: السلطة التشريعية، التنفيذية، القضائية والإدارة العامة." },
      { property: "og:title", content: "النظام الرسمي للدولة | ERMA" },
      { property: "og:description", content: "سلطات دولة ERMA الأربع ومن يتولّى كل سلطة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Government,
});

function Government() {
  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 text-center">
        <p className="mb-3 text-sm tracking-[0.4em] text-primary" dir="ltr">STATE GOVERNMENT</p>
        <h1 className="font-display text-5xl font-bold leading-tight sm:text-7xl"><span className="text-gold" dir="ltr">ERMA</span></h1>
        <p className="mt-4 text-2xl font-bold">النظام الرسمي للدولة</p>
      </section>
      <main className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {BRANCHES.map((b) => (
            <article key={b.en} className="rounded-3xl border border-border bg-card p-8 text-center transition hover:shadow-gold">
              <h2 className="font-display text-3xl font-bold text-gold" dir="ltr">{b.en}</h2>
              <p className="mt-2 text-xl font-bold">{b.ar}</p>
              <p className="mt-4 inline-block rounded-full border border-primary/40 px-4 py-1 text-sm text-primary">{b.body}</p>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-primary/30 bg-card/60 p-5 text-center leading-relaxed">
          العقوبة النهائية تتحدد بعد مراجعة الأدلة وسماع دفاع المتهم.
        </p>
        <p className="mt-10 text-center text-sm tracking-[0.4em] text-primary" dir="ltr">CONSTITUTION • 2026</p>
      </main>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">© ERMA — جميع الحقوق محفوظة</footer>
    </div>
  );
}
