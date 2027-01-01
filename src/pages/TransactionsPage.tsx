import { useMemo, useState } from "react";
import { Plus, Search, Trash2, ReceiptText } from "lucide-react";
import { ExpenseForm } from "../components/ExpenseForm";
import { PageHeading } from "../components/PageHeading";
import { useFinance } from "../contexts/FinanceContext";
import type { Expense } from "../types";

const currency = (amount: number) => new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 0 }).format(amount);
const categories = ["الكل", "الطعام", "المواصلات", "المنزل", "التسوق", "الصحة", "ترفيه", "فواتير", "أخرى"];
const emoji: Record<string, string> = { الطعام: "🍲", المواصلات: "🚕", المنزل: "🏠", التسوق: "🛒", الصحة: "💊", ترفيه: "🎁", فواتير: "📈", "كورسات": "📚", أخرى: "🔖" };

export function TransactionsPage() {
  const { expenses, addExpense, deleteExpense } = useFinance();
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("الكل");
  const filtered = useMemo(() => expenses.filter((expense) =>
    (category === "الكل" || expense.category === category) &&
    `${expense.title} ${expense.category}`.toLowerCase().includes(search.toLowerCase()),
  ).sort((a, b) => b.date.localeCompare(a.date)), [category, expenses, search]);
  const total = filtered.reduce((sum, expense) => sum + expense.amount, 0);

  async function remove(expense: Expense) {
    if (window.confirm(`هل تريدين حذف مصروف «${expense.title}»؟`)) await deleteExpense(expense.id);
  }
  return <div>
    <PageHeading eyebrow="إدارة يومية" title="مصاريفك" description="كل حركة مالية في مكان واحد، بكل وضوح." action={<button className="button-primary" onClick={() => setModal(true)}><Plus size={17} /> إضافة مصروف</button>} />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[.04]"><div><p className="text-xs text-ink-muted dark:text-white/50">مجموع النتائج</p><p className="mt-1 text-xl font-bold">{currency(total)} <small className="text-[10px] font-normal text-ink-muted">ل.س</small></p></div><div className="flex w-full flex-wrap gap-2 sm:w-auto"><label className="search-field flex-1 sm:w-56"><Search size={16} /><input placeholder="ابحثي عن مصروف..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><select className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div></div>
    <section className="panel-card overflow-hidden !p-0">
      <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_40px] gap-3 border-b border-forest/10 bg-forest/[.025] px-5 py-3 text-[10px] font-semibold text-ink-muted dark:border-white/10 dark:bg-white/[.02] dark:text-white/45 sm:grid"><span>الوصف</span><span>التصنيف</span><span>التاريخ</span><span>المبلغ</span><span /></div>
      {filtered.length ? filtered.map((expense) => <div key={expense.id} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-forest/[.07] px-4 py-4 last:border-0 dark:border-white/[.07] sm:grid-cols-[1.4fr_1fr_1fr_1fr_40px] sm:px-5">
        <div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-base dark:bg-white/10">{emoji[expense.category] ?? "·"}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{expense.title}</p><p className="mt-1 text-[10px] text-ink-muted dark:text-white/45 sm:hidden">{expense.category} · {new Date(`${expense.date}T00:00:00`).toLocaleDateString("ar", { day: "numeric", month: "short", year: "numeric" })}</p></div></div>
        <span className="hidden text-xs text-ink-muted dark:text-white/55 sm:block">{expense.category}</span><span className="hidden text-xs text-ink-muted dark:text-white/55 sm:block">{new Date(`${expense.date}T00:00:00`).toLocaleDateString("ar", { day: "numeric", month: "short", year: "numeric" })}</span><span className="whitespace-nowrap text-sm font-bold">−{currency(expense.amount)} <small className="text-[9px] font-normal text-ink-muted">ل.س</small></span><button className="icon-button !h-8 !w-8 text-ink-muted hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-950/30" onClick={() => void remove(expense)} aria-label={`حذف ${expense.title}`}><Trash2 size={15} /></button>
      </div>) : <div className="px-5 py-16 text-center"><ReceiptText size={28} className="mx-auto text-forest/35 dark:text-white/30" /><p className="mt-3 text-sm font-semibold">ما في مصاريف مطابقة</p><p className="mt-1 text-xs text-ink-muted dark:text-white/45">{expenses.length ? "جرّبي تغيير كلمة البحث أو التصنيف." : "ابدئي بإضافة أول مصروف، وباقي التفاصيل تصير أوضح."}</p>{expenses.length === 0 && <button className="button-secondary mt-4" onClick={() => setModal(true)}><Plus size={15} /> إضافة مصروف</button>}</div>}
    </section>
    {modal && <ExpenseForm onSave={addExpense} onClose={() => setModal(false)} />}
  </div>;
}
