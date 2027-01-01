import { Moon, Palette, ShieldCheck, Sun, UserRound } from "lucide-react";
import { PageHeading } from "../components/PageHeading";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

export function SettingsPage() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();
  return <div><PageHeading eyebrow="مساحتك الخاصة" title="الإعدادات" description="تفضيلات بسيطة لتجربة تناسبك." />
    <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
      <section className="panel-card"><div className="mb-5 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-white/10 dark:text-[#ffd60a]"><UserRound size={19} /></span><div><h2 className="font-bold">معلومات الحساب</h2><p className="text-[11px] text-ink-muted dark:text-white/45">تفاصيل ملفك الشخصي</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="field-label">الاسم<input className="field-input" value={user?.name ?? ""} readOnly /></label><label className="field-label">البريد الإلكتروني<input className="field-input" value={user?.email ?? ""} readOnly /></label></div><div className="mt-5 flex items-start gap-2 rounded-xl bg-forest/[.04] p-3 text-[11px] leading-5 text-ink-muted dark:bg-white/[.04] dark:text-white/50"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-forest dark:text-[#ffd60a]" /> بيانات الحساب للعرض فقط .</div>
      </section>
      <section className="panel-card"><div className="mb-5 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-white/10 dark:text-[#ffd60a]"><Palette size={19} /></span><div><h2 className="font-bold">المظهر</h2><p className="text-[11px] text-ink-muted dark:text-white/45">اختاري الأجواء المناسبة لك</p></div></div>
        <button className="flex w-full items-center justify-between rounded-2xl border border-forest/10 p-4 text-right transition hover:bg-forest/[.03] dark:border-white/10 dark:hover:bg-white/[.04]" onClick={toggle}><span className="flex items-center gap-3">{dark ? <Moon size={18} /> : <Sun size={18} />}<span><span className="block text-sm font-semibold">{dark ? "الوضع الداكن" : "الوضع الفاتح"}</span><span className="mt-1 block text-[10px] text-ink-muted dark:text-white/45">احفظي تفضيلك على هذا الجهاز</span></span></span><span className={`relative h-6 w-11 rounded-full transition ${dark ? "bg-forest" : "bg-forest/15"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${dark ? "right-1" : "right-6"}`} /></span></button>
        <div className="mt-5"><p className="mb-3 text-xs font-semibold">ألوان نماء</p><div className="flex items-center gap-2"><span className="h-8 w-8 rounded-full bg-[#0f5b4a]" /><span className="h-8 w-8 rounded-full border border-forest/10 bg-[#f3ead8]" /><span className="h-8 w-8 rounded-full bg-[#ffd60a]" /><p className="mr-2 text-[10px] text-ink-muted dark:text-white/45">أخضر هادئ، كريمي دافئ، ولمسة شمسية.</p></div></div>
      </section>
    </div>
  </div>;
}
