// ============ USER & AUTH ============
export type UserPlan = "free" | "pf" | "pj";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: UserPlan;
  createdAt: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  currency: string;
  dateFormat: string;
  firstDayOfWeek: number;
  closingDay: number;
  theme: "light" | "dark" | "system";
}

// ============ ACCOUNTS ============
export type AccountType = "checking" | "savings" | "wallet" | "investment" | "other";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  initialBalance: number;
  color: string;
  icon: string;
  institution?: string;
  archived: boolean;
  userId: string;
}

// ============ CREDIT CARDS ============
export interface CreditCard {
  id: string;
  name: string;
  limit: number;
  closingDay: number;
  dueDay: number;
  color: string;
  brand: string;
  currentBill: number;
  userId: string;
}

// ============ CATEGORIES ============
export type CategoryType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  parentId?: string;
  subcategories?: Category[];
  userId?: string;
}

// ============ TRANSACTIONS ============
export type TransactionType = "income" | "expense" | "transfer";
export type TransactionStatus = "completed" | "pending";
export type RecurrenceType = "none" | "daily" | "weekly" | "biweekly" | "monthly" | "yearly";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  accountId: string;
  categoryId: string;
  subcategoryId?: string;
  description?: string;
  tags?: string[];
  attachments?: string[];
  recurrence: RecurrenceType;
  installments?: number;
  currentInstallment?: number;
  status: TransactionStatus;
  toAccountId?: string; // for transfers
  userId: string;
}

// ============ BUDGETS ============
export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  spent: number;
  month: string; // YYYY-MM
  userId: string;
}

// ============ GOALS ============
export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon: string;
  color: string;
  accountId?: string;
  userId: string;
}

// ============ INVESTMENTS ============
export type InvestmentType = "fixed_income" | "stocks" | "reits" | "etfs" | "crypto" | "savings" | "other";

export interface Investment {
  id: string;
  name: string;
  type: InvestmentType;
  investedAmount: number;
  currentValue: number;
  applicationDate: string;
  maturityDate?: string;
  userId: string;
}

// ============ PJ TYPES ============
export type ReceivableStatus = "open" | "received" | "overdue" | "cancelled";
export type PayableStatus = "open" | "paid" | "overdue" | "cancelled";

export interface Client {
  id: string;
  name: string;
  document: string; // CPF/CNPJ
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  active: boolean;
  userId: string;
}

export interface Supplier {
  id: string;
  name: string;
  document: string;
  email?: string;
  phone?: string;
  address?: string;
  bankInfo?: string;
  notes?: string;
  active: boolean;
  userId: string;
}

export interface Receivable {
  id: string;
  clientId: string;
  amount: number;
  amountReceived: number;
  issueDate: string;
  dueDate: string;
  paymentMethod?: string;
  documentNumber?: string;
  description?: string;
  status: ReceivableStatus;
  costCenterId?: string;
  userId: string;
}

export interface Payable {
  id: string;
  supplierId: string;
  amount: number;
  amountPaid: number;
  issueDate: string;
  dueDate: string;
  categoryId?: string;
  costCenterId?: string;
  documentNumber?: string;
  description?: string;
  status: PayableStatus;
  userId: string;
}

export interface CostCenter {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  userId: string;
}

// ============ UI TYPES ============
export type ViewMode = "pf" | "pj";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  pjOnly?: boolean;
  children?: NavItem[];
}
