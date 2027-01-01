import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api";
import type { AppNotification, Budget, Expense, ExpenseInput } from "../types";
import { useAuth } from "./AuthContext";

interface FinanceContextValue {
  expenses: Expense[];
  budgets: Budget[];
  notifications: AppNotification[];
  loading: boolean;
  refresh: () => Promise<void>;
  addExpense: (input: ExpenseInput) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  saveBudget: (budget: Omit<Budget, "id"> & { id?: string }) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  markNotificationsRead: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setExpenses([]);
      setBudgets([]);
      setNotifications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [nextExpenses, nextBudgets, nextNotifications] = await Promise.all([
        api.getExpenses(user),
        api.getBudgets(user),
        api.getNotifications(user),
      ]);
      setExpenses(nextExpenses);
      setBudgets(nextBudgets);
      setNotifications(nextNotifications);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { void refresh(); }, [refresh]);

  const value = useMemo<FinanceContextValue>(() => ({
    expenses,
    budgets,
    notifications,
    loading,
    refresh,
    async addExpense(input) {
      if (!user) return;
      await api.addExpense(user, input);
      await refresh();
    },
    async deleteExpense(expenseId) {
      if (!user) return;
      await api.deleteExpense(user, expenseId);
      await refresh();
    },
    async saveBudget(budget) {
      if (!user) return;
      setBudgets(await api.saveBudget(user, budget));
    },
    async deleteBudget(budgetId) {
      if (!user) return;
      setBudgets(await api.deleteBudget(user, budgetId));
    },
    async markNotificationsRead() {
      if (!user) return;
      await api.markNotificationsRead(user);
      await refresh();
    },
  }), [budgets, expenses, loading, notifications, refresh, user]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used within FinanceProvider");
  return context;
}
