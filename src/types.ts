export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface ExpenseInput {
  title: string;
  category: string;
  amount: number;
  date: string;
}
