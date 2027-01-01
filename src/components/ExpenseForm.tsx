import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Expense, ExpenseInput } from "../types";

const categories = ["الطعام", "المواصلات", "المنزل", "التسوق", "الصحة", "ترفيه", "فواتير", "كورسات", "أخرى"];

export function ExpenseForm({ initial, onSave, onClose }: { initial?: Expense; onSave: (input: ExpenseInput) => Promise<void>; onClose: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [category, setCategory] = useState(initial?.category ?? "الطعام");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || !date) {
      setError("أدخلي وصفاً ومبلغاً صحيحاً وتاريخاً للمصروف.");
      return;
    }
    setSaving(true);
    try {
      await onSave({ title: title.trim(), category, amount: parsedAmount, date });
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "تعذر حفظ المصروف.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="modal-card" onSubmit={(event) => void submit(event)}>
      <div className="mb-6 flex items-start justify-between"><div><p className="text-xs font-semibold text-forest/65 dark:text-[#ffd60a]/70">مصروف جديد</p><h2 className="mt-1 text-xl font-bold">سجّلي حركة مالية</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="إغلاق"><X size={18} /></button></div>
      <label className="field-label">وصف المصروف<input className="field-input" placeholder="مثال: مشتريات الأسبوع" value={title} onChange={(event) => setTitle(event.target.value)} autoFocus /></label>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="field-label">المبلغ<input className="field-input" type="number" min="1" step="1" placeholder="0" value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
        <label className="field-label">التصنيف<select className="field-input" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <label className="field-label mt-4">التاريخ<input className="field-input" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      <div className="mt-6 flex gap-3"><button className="button-primary flex-1" disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ المصروف"}</button><button type="button" className="button-secondary" onClick={onClose}>إلغاء</button></div>
    </form>
  </div>;
}
