import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { membersQuery, type Profile } from "@/lib/social";
import { Input } from "@/components/ui/input";
import { MemberAvatar, MemberName } from "./MemberAvatar";

export function MemberPicker({ onPick, excludeId }: { onPick: (p: Profile) => void; excludeId?: string }) {
  const [term, setTerm] = useState("");
  const { data = [], isLoading } = useQuery(membersQuery(term));
  const list = data.filter((p) => p.id !== excludeId);
  return (
    <div className="space-y-2">
      <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="ابحث باسم العضو" aria-label="بحث عن عضو" />
      <div className="max-h-56 space-y-1 overflow-y-auto">
        {isLoading ? <p className="p-2 text-sm text-muted-foreground">جارٍ البحث...</p> : list.length === 0 ? (
          <p className="p-2 text-sm text-muted-foreground">لا يوجد أعضاء بهذا الاسم.</p>
        ) : list.map((p) => (
          <button key={p.id} type="button" onClick={() => onPick(p)}
            className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg p-2 text-right transition hover:bg-accent">
            <MemberAvatar member={p} size={36} />
            <MemberName member={p} />
          </button>
        ))}
      </div>
    </div>
  );
}
