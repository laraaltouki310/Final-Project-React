import { useMemo } from "react";
import { ArrowDownLeft, ArrowUpLeft, ChartNoAxesCombined } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PageHeading } from "../components/PageHeading";
import { useFinance } from "../contexts/FinanceContext";

const colors = ["#0f5b4a", "#83a78b", "#d7b651", "#9988b8", "#d68e70", "#6d9eae", "#bacfbe", "#cfc5b2"];
const format = (amount: number) => new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 0 }).format(amount);
const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function ReportsPage() {
  const { expenses, budgets } = useFinance();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthExpenses = useMemo(() => expenses.filter((expense) => {
    const date = new Date(`${expense.date}T00:00:00`);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }), [currentMonth, currentYear, expenses]);
  const breakdown = useMemo(() => Object.entries(monthExpenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] ?? 0) + expense.amount;
    return acc;
  }, {})).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value), [monthExpenses]);
  const total = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const budgetTotal = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const dailyAverage = now.getDate() ? total / now.getDate() : 0;
  const days = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - (5 - index) * 5));
    const key = localDateKey(date);
    const start = new Date(date); start.setDate(date.getDate() - 4);
    const sum = monthExpenses.filter((expense) => expense.date >= localDateKey(start) && expense.date <= key).reduce((acc, expense) => acc + expense.amount, 0);
    return { label: date.toLocaleDateString("ar", { day: "numeric", month: "short" }), sum };
  });
  return <div>
    <PageHeading eyebrow="قراءة شهرية" title="تقاريرك" description="نظرة بسيطة تساعدك تفهمي عادات الإنفاق." />
    <div className="mb-5 grid gap-4 sm:grid-cols-3">
      {[{ label: "إجمالي ما أُنفق", value: total, icon: ArrowUpLeft }, { label: "متوسط يومي", value: dailyAverage, icon: ChartNoAxesCombined }, { label: "المتبقي من الخطة", value: Math.max(budgetTotal - total, 0), icon: ArrowDownLeft }].map(({ label, value, icon: Icon }) => <article key={label} className="panel-card"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-white/10 dark:text-[#ffd60a]"><Icon size={17} /></span><p className="mt-4 text-xs text-ink-muted dark:text-white/50">{label}</p><p className="mt-1 text-2xl font-bold">{format(value)} <small className="text-[9px] font-normal text-ink-muted">ل.س</small></p></article>)}
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel-card"><h2 className="font-bold">توزيع المصاريف</h2><p className="mt-1 text-[11px] text-ink-muted dark:text-white/45">حسب التصنيف خلال الشهر الحالي</p>
        {breakdown.length ? <><div className="relative mx-auto mt-2 h-64 max-w-sm" dir="ltr"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={breakdown} dataKey="value" nameKey="name" innerRadius={72} outerRadius={103} paddingAngle={4} stroke="none">{breakdown.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(value) => [`${format(Number(value))} ل.س`]} contentStyle={{ borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-[10px] text-ink-muted">إجمالي الشهر</span><span className="mt-1 text-xl font-bold">{format(total)}</span><span className="text-[9px] text-ink-muted">ل.س</span></div></div><div className="grid grid-cols-2 gap-3">{breakdown.map((item, index) => <div key={item.name} className="flex items-center gap-2 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} /><span className="flex-1 text-ink-muted dark:text-white/60">{item.name}</span><b>{format(item.value)} ل.س</b></div>)}</div></> : <p className="py-20 text-center text-sm text-ink-muted dark:text-white/50">أضيفي مصاريف هذا الشهر لعرض التقرير.</p>}
      </section>
      <section className="panel-card"><h2 className="font-bold">على امتداد الشهر</h2><p className="mt-1 text-[11px] text-ink-muted dark:text-white/45">مجموع المصروف خلال فترات متتابعة من خمسة أيام</p><div className="mt-6 space-y-5">{days.map((item, index) => {
        const max = Math.max(...days.map((day) => day.sum), 1);
        return <div key={`${item.label}-${index}`}><div className="mb-2 flex justify-between text-xs"><span className="text-ink-muted dark:text-white/55">{item.label}</span><span className="font-semibold">{format(item.sum)} ل.س</span></div><div className="h-2 overflow-hidden rounded-full bg-forest/[.07] dark:bg-white/10"><div className="h-full rounded-full" style={{ width: `${item.sum / max * 100}%`, backgroundColor: colors[index % colors.length] }} /></div></div>;
      })}</div><div className="mt-8 rounded-2xl bg-cream/70 p-4 dark:bg-white/[.05]"><p className="text-xs font-semibold">لمحة نماء 🌱</p><p className="mt-2 text-xs leading-6 text-ink-muted dark:text-white/55">{total === 0 ? "أضيفي مصروفاتك بالتدريج، وستظهر لكِ أنماط الإنفاق هنا." : total <= budgetTotal ? "إنفاقك حتى الآن ضمن إجمالي الميزانية الشهرية. أحسنتِ في متابعة خطتك." : "إجمالي الإنفاق أعلى من مجموع ميزانياتك. راجعي التصنيفات لتحديث خطتك."}</p></div></section>
    </div>
  </div>;
}
