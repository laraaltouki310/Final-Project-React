import type { AppNotification, Budget, Expense, ExpenseInput, User } from "./types";

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
const KEYS = {
  users: "namaa.users",
  session: "namaa.session",
  user: "namaa.user",
  expenses: "namaa.expenses",
  budgets: "namaa.budgets",
  notifications: "namaa.notifications",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function id(): string {
  return crypto.randomUUID();
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) throw new Error("تعذر الاتصال بالخادم.");
  const token = localStorage.getItem(KEYS.session);
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(body?.message ?? "حدث خطأ أثناء تنفيذ الطلب.");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

async function passwordHash(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: new TextEncoder().encode(salt),
    iterations: 120_000,
    hash: "SHA-256",
  }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function scopedKey(key: string, user: User): string {
  return `${key}.${user.id}`;
}

function initializeLocalAccount(user: User, passwordHash: string): void {
  const users = read<Array<User & { passwordHash: string }>>(KEYS.users, []);
  users.push({ ...user, passwordHash });
  write(KEYS.users, users);
  write(scopedKey(KEYS.expenses, user), []);
  write(scopedKey(KEYS.budgets, user), [
    { id: id(), category: "الطعام", limit: 1800 },
    { id: id(), category: "المواصلات", limit: 900 },
    { id: id(), category: "المنزل", limit: 2400 },
    { id: id(), category: "التسوق", limit: 1200 },
  ]);
  write(scopedKey(KEYS.notifications, user), []);
}

function nameFromEmail(email: string): string {
  const name = email.split("@")[0].replace(/[._+-]+/g, " ").trim();
  return name || "صديقتي";
}

export const api = {
  isLocalMode: !API_URL,

  async login(email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new Error("أدخلي البريد الإلكتروني وكلمة المرور.");
    }
    if (API_URL) {
      const result = await request<{ user: User; token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      localStorage.setItem(KEYS.session, result.token);
      write(KEYS.user, result.user);
      return result.user;
    }
    const users = read<Array<User & { passwordHash: string }>>(KEYS.users, []);
    const user = users.find((item) => item.email.toLowerCase() === normalizedEmail);
    if (user && user.passwordHash !== await passwordHash(password, user.id)) {
      throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }
    if (user) {
      write(KEYS.session, user);
      return { id: user.id, name: user.name, email: user.email };
    }

    const newUser: User = { id: id(), name: nameFromEmail(normalizedEmail), email: normalizedEmail };
    initializeLocalAccount(newUser, await passwordHash(password, newUser.id));
    write(KEYS.session, newUser);
    return newUser;
  },

  async register(name: string, email: string, password: string): Promise<User> {
    if (API_URL) {
      const result = await request<{ user: User; token: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      localStorage.setItem(KEYS.session, result.token);
      write(KEYS.user, result.user);
      return result.user;
    }
    const users = read<Array<User & { passwordHash: string }>>(KEYS.users, []);
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((item) => item.email.toLowerCase() === normalizedEmail)) {
      throw new Error("هذا البريد مسجل مسبقاً. سجّلي الدخول بدلاً من ذلك.");
    }
    const user: User = { id: id(), name, email: normalizedEmail };
    initializeLocalAccount(user, await passwordHash(password, user.id));
    write(KEYS.session, user);
    return user;
  },

  async forgotPassword(email: string): Promise<void> {
    if (API_URL) {
      await request<void>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      return;
    }
    const users = read<User[]>(KEYS.users, []);
    if (!users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("لم نعثر على حساب بهذا البريد الإلكتروني.");
    }
  },

  async getExpenses(user: User): Promise<Expense[]> {
    return API_URL
      ? request<Expense[]>("/expenses")
      : read<Expense[]>(scopedKey(KEYS.expenses, user), []);
  },

  async addExpense(user: User, input: ExpenseInput): Promise<Expense> {
    if (API_URL) {
      return request<Expense>("/expenses", { method: "POST", body: JSON.stringify(input) });
    }
    const expense = { ...input, id: id() };
    const list = read<Expense[]>(scopedKey(KEYS.expenses, user), []);
    write(scopedKey(KEYS.expenses, user), [expense, ...list]);
    const notifications = read<AppNotification[]>(scopedKey(KEYS.notifications, user), []);
    write(scopedKey(KEYS.notifications, user), [{
      id: id(),
      title: "تمت إضافة مصروف",
      message: `أُضيف ${expense.title} بقيمة ${expense.amount.toLocaleString("ar")} ل.س`,
      createdAt: new Date().toISOString(),
      read: false,
    }, ...notifications]);
    return expense;
  },

  async deleteExpense(user: User, expenseId: string): Promise<void> {
    if (API_URL) {
      await request<void>(`/expenses/${expenseId}`, { method: "DELETE" });
      return;
    }
    const list = read<Expense[]>(scopedKey(KEYS.expenses, user), []);
    write(scopedKey(KEYS.expenses, user), list.filter((expense) => expense.id !== expenseId));
  },

  async getBudgets(user: User): Promise<Budget[]> {
    return API_URL
      ? request<Budget[]>("/budgets")
      : read<Budget[]>(scopedKey(KEYS.budgets, user), []);
  },

  async saveBudget(user: User, budget: Omit<Budget, "id"> & { id?: string }): Promise<Budget[]> {
    if (API_URL) {
      await request<Budget>(budget.id ? `/budgets/${budget.id}` : "/budgets", {
        method: budget.id ? "PUT" : "POST",
        body: JSON.stringify(budget),
      });
      return request<Budget[]>("/budgets");
    }
    const budgets = read<Budget[]>(scopedKey(KEYS.budgets, user), []);
    const next = budget.id
      ? budgets.map((item) => item.id === budget.id ? { ...budget, id: item.id } : item)
      : [...budgets, { ...budget, id: id() }];
    write(scopedKey(KEYS.budgets, user), next);
    return next;
  },

  async deleteBudget(user: User, budgetId: string): Promise<Budget[]> {
    if (API_URL) {
      await request<void>(`/budgets/${budgetId}`, { method: "DELETE" });
      return request<Budget[]>("/budgets");
    }
    const budgets = read<Budget[]>(scopedKey(KEYS.budgets, user), []);
    const next = budgets.filter((budget) => budget.id !== budgetId);
    write(scopedKey(KEYS.budgets, user), next);
    return next;
  },

  async getNotifications(user: User): Promise<AppNotification[]> {
    return API_URL
      ? request<AppNotification[]>("/notifications")
      : read<AppNotification[]>(scopedKey(KEYS.notifications, user), []);
  },

  async markNotificationsRead(user: User): Promise<void> {
    if (API_URL) {
      await request<void>("/notifications/read", { method: "PATCH" });
      return;
    }
    const notifications = read<AppNotification[]>(scopedKey(KEYS.notifications, user), []);
    write(scopedKey(KEYS.notifications, user), notifications.map((item) => ({ ...item, read: true })));
  },

  logout(): void {
    localStorage.removeItem(KEYS.session);
    localStorage.removeItem(KEYS.user);
  },

  getStoredUser(): User | null {
    if (API_URL) return read<User | null>(KEYS.user, null);
    const raw = localStorage.getItem(KEYS.session);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },
};
