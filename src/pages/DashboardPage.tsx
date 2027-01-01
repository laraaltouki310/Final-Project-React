import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowUpLeft, CalendarDays, Plus, Sparkles, Target, Wallet } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useNavigate } from "react-router-dom";
import { ExpenseForm } from "../components/ExpenseForm";
import { PageHeading } from "../components/PageHeading";
import { useAuth } from "../contexts/AuthContext";
import { useFinance } from "../contexts/FinanceContext";
import type { Expense } from "../types";

const money = (amount: number) => new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 0 }).format(amount);
const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const categories: Record<string, string> = { الطعام: "bg-[#f5dfb9]", المواصلات: "bg-[#dce8dd]", المنزل: "bg-[#e2dbee]", التسوق: "bg-[#ffe699]", الصحة: "bg-[#e7d6ce]", ترفيه: "bg-[#dae4f1]", فواتير: "bg-[#cde5df]", أخرى: "bg-[#e8e8e4]" };
const iconByCategory: Record<string, string> = { الطعام: "◌", المواصلات: "↗", المنزل: "⌂", التسوق: "◇", الصحة: "+", ترفيه: "✳", فواتير: "▤", أخرى: "·" };

function isCurrentMonth(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  const now = new Date();
  return parsed.getMonth() === now.getMonth() && parsed.getFullYear() === now.getFullYear();
}

function RecentExpense({ expense }: { expense: Expense }) {
  return <div className="flex items-center gap-3 border-b border-forest/[.07] py-3 last:border-0 dark:border-white/[.07]">
    <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg text-forest ${categories[expense.category] ?? categories["أخرى"]}`}>{iconByCategory[expense.category] ?? "·"}</span>
    <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{expense.title}</p><p className="mt-1 text-[10px] text-ink-muted dark:text-white/45">{expense.category} · {new Date(`${expense.date}T00:00:00`).toLocaleDateString("ar", { day: "numeric", month: "short" })}</p></div>
    <p className="whitespace-nowrap text-sm font-bold">−{money(expense.amount)} <small className="text-[9px] font-normal text-ink-muted">ل.س</small></p>
  </div>;
}

export function DashboardPage() {
  const { user } = useAuth();
  const { expenses, budgets, addExpense, loading } = useFinance();
  const [formOpen, setFormOpen] = useState(false);
  const navigate = useNavigate();
  const monthExpenses = useMemo(() => expenses.filter((item) => isCurrentMonth(item.date)), [expenses]);
  const spent = monthExpenses.reduce((sum, item) => sum + item.amount, 0);
  const budgetTotal = budgets.reduce((sum, item) => sum + item.limit, 0);
  const remaining = Math.max(0, budgetTotal - spent);
  const chartData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(now);
      day.setDate(now.getDate() - (6 - index));
      const key = localDateKey(day);
      return {
        day: day.toLocaleDateString("ar", { weekday: "short" }),
        amount: expenses.filter((expense) => expense.date === key).reduce((sum, expense) => sum + expense.amount, 0),
      };
    });
  }, [expenses]);
  const recent = [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const topCategory = Object.entries(monthExpenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] ?? 0) + expense.amount;
    return acc;
  }, {})).sort((a, b) => b[1] - a[1])[0];
  const spentPercent = budgetTotal ? Math.min((spent / budgetTotal) * 100, 100) : 0;

  return <div>
    <PageHeading eyebrow={today} title={`صباحك هادئ يا ${user?.name.split(" ")[0] ?? "صديقتي"} 🌿`} description="هذه لمحتك المالية لهذا الشهر — كل شيء بخطوة واحدة." action={<button className="button-primary" onClick={() => setFormOpen(true)}><Plus size={17} /> إضافة مصروف</button>} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article className="summary-card summary-card-green"><div className="flex items-start justify-between"><div><p className="text-xs text-white/65">المتبقي من الميزانية</p><p className="mt-3 text-2xl font-bold">{money(remaining)} <small className="text-[10px] font-normal text-white/65">ل.س</small></p></div><span className="summary-icon"><Wallet size={19} /></span></div><div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#ffd60a]" style={{ width: `${100 - spentPercent}%` }} /></div><p className="mt-2 text-[10px] text-white/60">{Math.round(100 - spentPercent)}٪ ما زالت متاحة</p></article>
      <article className="summary-card"><div className="flex items-start justify-between"><div><p className="text-xs text-ink-muted dark:text-white/50">إجمالي المصاريف</p><p className="mt-3 text-2xl font-bold">{money(spent)} <small className="text-[10px] font-normal text-ink-muted">ل.س</small></p></div><span className="summary-icon summary-icon-yellow"><ArrowUpLeft size={19} /></span></div><div className="mt-5 flex items-center gap-1 text-[10px] text-ink-muted dark:text-white/45"><CalendarDays size={12} /> من بداية الشهر الحالي</div></article>
      <article className="summary-card"><div className="flex items-start justify-between"><div><p className="text-xs text-ink-muted dark:text-white/50">ميزانية الشهر</p><p className="mt-3 text-2xl font-bold">{money(budgetTotal)} <small className="text-[10px] font-normal text-ink-muted">ل.س</small></p></div><span className="summary-icon summary-icon-neutral"><Target size={19} /></span></div><div className="mt-5 text-[10px] text-ink-muted dark:text-white/45">{budgets.length} تصنيفات ضمن خطتك</div></article>
      <article className="summary-card"><div className="flex items-start justify-between"><div><p className="text-xs text-ink-muted dark:text-white/50">أعلى تصنيف إنفاقاً</p><p className="mt-3 text-2xl font-bold">{topCategory ? topCategory[0] : "—"}</p></div><span className="summary-icon summary-icon-yellow"><Sparkles size={19} /></span></div><div className="mt-5 text-[10px] text-ink-muted dark:text-white/45">{topCategory ? `${money(topCategory[1])} ل.س هذا الشهر` : "أضيفي أول مصروف لتبدئي"}</div></article>
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.4fr_.9fr]">
      <section className="panel-card"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">وتيرة الإنفاق</h2><p className="mt-1 text-[11px] text-ink-muted dark:text-white/45">مصاريفك خلال الأيام السبعة الماضية</p></div><span className="rounded-full bg-forest/[.06] px-3 py-1 text-[10px] font-medium text-forest/75 dark:bg-white/[.08] dark:text-white/65">آخر ٧ أيام</span></div>
        <div className="h-56 w-full" dir="ltr"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}><defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0f5b4a" stopOpacity={0.22} /><stop offset="95%" stopColor="#0f5b4a" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="currentColor" opacity={0.08} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#82918b" }} /><Tooltip formatter={(value) => [`${money(Number(value))} ل.س`, "المصروف"]} contentStyle={{ borderRadius: 12, border: "1px solid #e8eee8", fontSize: 12 }} /><Area type="monotone" dataKey="amount" stroke="#0f5b4a" strokeWidth={2.5} fill="url(#spendFill)" /></AreaChart></ResponsiveContainer></div>
      </section>
      <section className="panel-card"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold">ميزانيتك حسب التصنيف</h2><p className="mt-1 text-[11px] text-ink-muted dark:text-white/45">متابعة هادئة لخطة الشهر</p></div><button className="text-xs font-semibold text-forest dark:text-[#ffd60a]" onClick={() => navigate("/app/budgets")}>عرض الكل <ArrowLeft size={13} className="mr-1 inline" /></button></div>
        <div className="space-y-4">{budgets.length === 0 && <p className="py-8 text-center text-xs text-ink-muted">أنشئي ميزانيتك الأولى من صفحة الميزانيات.</p>}{budgets.slice(0, 4).map((budget, index) => {
          const value = monthExpenses.filter((item) => item.category === budget.category).reduce((sum, item) => sum + item.amount, 0);
          const percent = budget.limit ? Math.min(value / budget.limit * 100, 100) : 0;
          return <div key={budget.id}><div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium">{budget.category}</span><span className="text-ink-muted dark:text-white/50">{money(value)} <span className="opacity-60">/ {money(budget.limit)}</span></span></div><div className="h-2 overflow-hidden rounded-full bg-forest/[.07] dark:bg-white/10"><div className={`h-full rounded-full ${index === 0 ? "bg-[#0f5b4a] dark:bg-[#ffd60a]" : index === 1 ? "bg-[#87a88b]" : index === 2 ? "bg-[#d5b351]" : "bg-[#9a8cba]"}`} style={{ width: `${percent}%` }} /></div></div>;
        })}</div>
      </section>
    </div>
    <section className="panel-card mt-5"><div className="mb-2 flex items-center justify-between"><div><h2 className="font-bold">آخر الحركات</h2><p className="mt-1 text-[11px] text-ink-muted dark:text-white/45">كل مصروف مسجّل يساعدك على رؤية الصورة كاملة.</p></div><button className="text-xs font-semibold text-forest dark:text-[#ffd60a]" onClick={() => navigate("/app/transactions")}>كل المصاريف <ArrowLeft size={13} className="mr-1 inline" /></button></div>
      {loading ? <p className="py-6 text-center text-sm text-ink-muted">جارٍ تحميل بياناتك...</p> : recent.length ? <div className="mt-2">{recent.map((expense) => <RecentExpense key={expense.id} expense={expense} />)}</div> : <div className="py-8 text-center"><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-forest/10 text-forest dark:bg-white/10 dark:text-[#ffd60a]"><ArrowDownLeft size={20} /></span><p className="mt-3 text-sm font-semibold">بداية موفقة!</p><p className="mt-1 text-xs text-ink-muted dark:text-white/50">أضيفي أول مصروف ليظهر هنا.</p><button className="button-secondary mt-4" onClick={() => setFormOpen(true)}><Plus size={15} /> سجّلي مصروفاً</button></div>}
    </section>
    {formOpen && <ExpenseForm onClose={() => setFormOpen(false)} onSave={addExpense} />}
  </div>;
}

const today = new Date().toLocaleDateString("ar", { weekday: "long", day: "numeric", month: "long" });
