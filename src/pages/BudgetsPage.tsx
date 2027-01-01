import { useMemo, useState, type FormEvent } from "react";
import { Plus, Target, Trash2, X } from "lucide-react";
import { PageHeading } from "../components/PageHeading";
import { useFinance } from "../contexts/FinanceContext";

const currency = (amount: number) => new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 0 }).format(amount);
const choices = ["الطعام", "المواصلات", "المنزل", "التسوق", "الصحة", "ترفيه", "فواتير", "كورسات", "أخرى"];
const colorList = ["#0f5b4a", "#91ad89", "#d5b351", "#9a8cba", "#d89072", "#6d9fac"];
const currentMonth = (date: string) => {
  const item = new Date(`${date}T00:00:00`), now = new Date();
  return item.getMonth() === now.getMonth() && item.getFullYear() === now.getFullYear();
};

function BudgetModal({ onClose, onSave, existing, usedCategories }: { onClose: () => void; onSave: (category: string, limit: number, id?: string) => Promise<void>; existing?: { id: string; category: string; limit: number }; usedCategories: string[] }) {
  const [category, setCategory] = useState(existing?.category ?? choices.find((item) => !usedCategories.includes(item)) ?? choices[0]);
  const [limit, setLimit] = useState(existing ? String(existing.limit) : "");
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!Number.isFinite(Number(limit)) || Number(limit) < 1) { setError("أدخلي مبلغاً صحيحاً أكبر من صفر."); return; }
    try { await onSave(category, Number(limit), existing?.id); onClose(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "تعذر حفظ الميزانية."); }
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="modal-card" onSubmit={(event) => void submit(event)}><div className="mb-6 flex items-start justify-between"><div><p className="text-xs font-semibold text-forest/65 dark:text-[#ffd60a]/70">خطة الشهر</p><h2 className="mt-1 text-xl font-bold">{existing ? "تعديل الميزانية" : "ميزانية جديدة"}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="إغلاق"><X size={18} /></button></div><label className="field-label">التصنيف<select className="field-input" value={category} onChange={(event) => setCategory(event.target.value)}>{choices.map((item) => <option key={item} disabled={!existing && usedCategories.includes(item)}>{item}</option>)}</select></label><label className="field-label mt-4">الحد الشهري (ل.س)<input className="field-input" type="number" min="1" step="1" required placeholder="مثال: ١٥٠٠" value={limit} onChange={(event) => setLimit(event.target.value)} /></label>{error && <p className="mt-3 text-xs text-red-600">{error}</p>}<button className="button-primary mt-6 w-full">حفظ الميزانية</button></form></div>;
}

export function BudgetsPage() {
  const { budgets, expenses, saveBudget, deleteBudget } = useFinance();
  const [editing, setEditing] = useState<{ id: string; category: string; limit: number } | null>(null);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const monthExpenses = useMemo(() => expenses.filter((expense) => currentMonth(expense.date)), [expenses]);
  const totalLimit = budgets.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = monthExpenses.reduce((sum, item) => sum + item.amount, 0);

  async function save(category: string, limit: number, id?: string) {
    const duplicate = budgets.find((item) => item.category === category && item.id !== id);
    if (duplicate) throw new Error("لديك ميزانية لهذا التصنيف. اختاري تصنيفاً آخر أو عدّلي الموجودة.");
    await saveBudget({ category, limit, ...(id ? { id } : {}) });
  }

  async function removeBudget(budget: { id: string; category: string }) {
    const confirmed = window.confirm(`هل تريدين حذف ميزانية «${budget.category}»؟ ستبقى المصاريف المسجّلة كما هي.`);
    if (!confirmed) return;
    setDeletingId(budget.id);
    setActionError("");
    try {
      await deleteBudget(budget.id);
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "تعذر حذف الميزانية.");
    } finally {
      setDeletingId(null);
    }
  }

  return <div>
    <PageHeading eyebrow="خطتك الشهرية" title="ميزانياتك" description="حددي مساحة لكل تصنيف، وتابعي تقدمك بدون ضغط." action={<button className="button-primary" onClick={() => setAdding(true)}><Plus size={17} /> ميزانية جديدة</button>} />
    {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{actionError}</p>}
    <section className="mb-6 grid gap-4 sm:grid-cols-3">
      {[{ label: "إجمالي الميزانية", value: totalLimit, icon: Target }, { label: "إجمالي المصروف", value: totalSpent, icon: null }, { label: "المتبقي", value: Math.max(totalLimit - totalSpent, 0), icon: null }].map((item, index) => <article key={item.label} className={`${index === 0 ? "bg-forest text-white" : "panel-card"} rounded-2xl p-5`}>{item.icon && <Target size={17} className="mb-3 text-[#ffd60a]" />}<p className={`text-xs ${index === 0 ? "text-white/60" : "text-ink-muted dark:text-white/50"}`}>{item.label}</p><p className="mt-2 text-xl font-bold">{currency(item.value)} <small className={`text-[9px] font-normal ${index === 0 ? "text-white/60" : "text-ink-muted"}`}>ل.س</small></p></article>)}
    </section>
    {budgets.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{budgets.map((budget, index) => {
      const spent = monthExpenses.filter((expense) => expense.category === budget.category).reduce((sum, expense) => sum + expense.amount, 0);
      const percent = budget.limit ? spent / budget.limit * 100 : 0;
      const over = percent >= 100;
      return <article key={budget.id} className="panel-card">
        <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest/10 text-forest dark:bg-white/10 dark:text-[#ffd60a]"><Target size={20} /></span><div><h2 className="font-bold">{budget.category}</h2><p className="mt-1 text-[10px] text-ink-muted dark:text-white/45">ميزانية شهرية</p></div></div><div className="flex items-center gap-1"><button className="button-text px-2 text-xs" onClick={() => setEditing(budget)}>تعديل</button><button className="icon-button !h-8 !w-8 text-ink-muted hover:!bg-red-50 hover:!text-red-600 disabled:opacity-40 dark:hover:!bg-red-950/30" onClick={() => void removeBudget(budget)} disabled={deletingId === budget.id} aria-label={`حذف ميزانية ${budget.category}`} title="حذف الميزانية"><Trash2 size={15} /></button></div></div>
        <div className="mt-6 flex items-end justify-between"><p className="text-2xl font-bold">{currency(spent)} <small className="text-[9px] font-normal text-ink-muted">ل.س</small></p><p className="text-xs text-ink-muted dark:text-white/50">من {currency(budget.limit)} ل.س</p></div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-forest/[.07] dark:bg-white/10"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(percent, 100)}%`, backgroundColor: over ? "#c86b56" : colorList[index % colorList.length] }} /></div>
        <div className="mt-2 flex justify-between text-[10px]"><span className={over ? "font-semibold text-red-600" : "text-ink-muted dark:text-white/45"}>{over ? "تجاوزتِ الحد" : `متبقي ${currency(Math.max(budget.limit - spent, 0))} ل.س`}</span><span className="text-ink-muted dark:text-white/45">{Math.round(percent)}٪</span></div>
      </article>;
    })}</div> : <div className="panel-card py-16 text-center"><Target className="mx-auto text-forest/35 dark:text-white/30" size={30} /><p className="mt-3 font-semibold">خطتك تبدأ من هنا</p><p className="mt-1 text-xs text-ink-muted dark:text-white/45">أضيفي ميزانية لتصنيف واحد أو أكثر وتابعي تقدمك.</p><button className="button-secondary mt-4" onClick={() => setAdding(true)}><Plus size={15} /> إضافة ميزانية</button></div>}
    {(adding || editing) && <BudgetModal key={editing?.id ?? "new"} existing={editing ?? undefined} usedCategories={budgets.map((item) => item.category)} onClose={() => { setAdding(false); setEditing(null); }} onSave={save} />}
  </div>;
}
