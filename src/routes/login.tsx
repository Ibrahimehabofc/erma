import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | ERMA" },
      { name: "description", content: "سجّل الدخول أو أنشئ حسابك في ERMA." },
      { property: "og:title", content: "تسجيل الدخول | ERMA" },
      { property: "og:description", content: "سجّل الدخول أو أنشئ حسابك في ERMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return void toast.error(error.message.includes("Email not confirmed") ? "لم يتم تأكيد البريد بعد. افتح رسالة التأكيد في بريدك أولاً." : "البريد أو كلمة المرور غير صحيحة، أو لا يوجد حساب بهذا البريد. إن لم تنشئ حساباً بعد فاضغط «أنشئ حساباً».");
      navigate({ to: "/me" });
    } else {
      const { error } = await supabase.auth.signUp({
        email, password, options: { emailRedirectTo: window.location.origin + "/me", data: { username: username.trim() } },
      });
      setBusy(false);
      if (error) return void toast.error(/weak|easy to guess/i.test(error.message) ? "كلمة المرور ضعيفة ومعروفة. اختر كلمة مرور أقوى تحتوي على حروف وأرقام ورموز." : /already registered/i.test(error.message) ? "هذا البريد مسجّل مسبقاً، سجّل الدخول بدلاً من ذلك." : "تعذّر إنشاء الحساب، حاول مرة أخرى.");
      toast.success("تم إنشاء الحساب. تحقّق من بريدك الإلكتروني لتأكيده ثم سجّل الدخول.");
      setMode("in");
    }
  }

  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      <div className="mx-auto max-w-md px-4 py-16">
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-8 shadow-gold">
          <h1 className="text-center font-display text-3xl font-bold text-gold">
            {mode === "in" ? "تسجيل الدخول" : "إنشاء حساب"}
          </h1>
          {mode === "up" && (
            <div className="space-y-2">
              <Label htmlFor="username">اسم المستخدم</Label>
              <Input id="username" required minLength={3} maxLength={24} dir="auto" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">كلمة المرور</Label>
            <Input id="password" type="password" dir="ltr" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" disabled={busy} className="w-full bg-gold text-primary-foreground">
            {busy ? "جارٍ..." : mode === "in" ? "تسجيل الدخول" : "إنشاء الحساب"}
          </Button>
          <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-sm text-muted-foreground hover:text-primary">
            {mode === "in" ? "ليس لديك حساب؟ أنشئ حساباً" : "لديك حساب؟ سجّل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
