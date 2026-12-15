import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useMe } from "@/hooks/use-auth";
import { isBanned, type Profile } from "@/lib/social";
import { SiteHeader } from "@/components/SiteHeader";

/** Members-only pages: shows a sign-in prompt to visitors and a notice to banned accounts. */
export function MemberGate({ children }: { children: (me: Profile) => ReactNode }) {
  const { userId, me, loading } = useMe();
  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      {loading ? (
        <p className="p-16 text-center text-muted-foreground">جارٍ التحميل...</p>
      ) : userId === null ? (
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="mb-5 text-lg">هذه الصفحة للأعضاء. سجّل الدخول أو أنشئ حساباً للمتابعة.</p>
          <Link to="/login" className="inline-flex rounded-full bg-gold px-8 py-3 font-bold text-primary-foreground">تسجيل الدخول</Link>
        </div>
      ) : me === null ? (
        <p className="p-16 text-center text-muted-foreground">جارٍ تجهيز حسابك...</p>
      ) : isBanned(me, new Date()) ? (
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="text-lg font-bold text-destructive">حسابك محظور</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {me.banned_permanent ? "الحظر دائم." : `الحظر ينتهي في ${new Date(me.banned_until ?? "").toLocaleString("ar-EG")}`}
          </p>
        </div>
      ) : children(me)}
    </div>
  );
}
