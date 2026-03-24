"use client";

import { Account, Budget, Category, Client, CostCenter, CreditCard, Goal, Investment, Payable, Receivable, Supplier, Transaction, User, ViewMode } from "@/types";
import { generateId } from "./utils";
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from "./constants";

// Simple event emitter for reactivity
type Listener = () => void;
const listeners = new Set<Listener>();
let batchCount = 0;

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  if (batchCount > 0) return; // skip during batch
  listeners.forEach((l) => l());
}

function startBatch() { batchCount++; }
function endBatch() {
  batchCount--;
  if (batchCount === 0) notify();
}

// Storage helper
function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(`maxapp_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`maxapp_${key}`, JSON.stringify(data));
  notify();
}

// ============ DEFAULT USER ============
const defaultUser: User = {
  id: "user1",
  name: "Usuário Demo",
  email: "demo@maxapp.com",
  plan: "pj",
  createdAt: "2026-01-01",
  preferences: {
    currency: "BRL",
    dateFormat: "dd/MM/yyyy",
    firstDayOfWeek: 0,
    closingDay: 1,
    theme: "light",
  },
};

// ============ STORE FUNCTIONS ============

// User
export function getUser(): User {
  return load("user", defaultUser);
}
export function updateUser(data: Partial<User>) {
  save("user", { ...getUser(), ...data });
}

// View Mode
export function getViewMode(): ViewMode {
  return load("viewMode", "pf");
}
export function setViewMode(mode: ViewMode) {
  save("viewMode", mode);
}

// Accounts
export function getAccounts(): Account[] {
  return load("accounts", []);
}
export function addAccount(data: Omit<Account, "id" | "userId">) {
  const accounts = getAccounts();
  accounts.push({ ...data, id: generateId(), userId: getUser().id });
  save("accounts", accounts);
}
export function updateAccount(id: string, data: Partial<Account>) {
  const accounts = getAccounts().map((a) => (a.id === id ? { ...a, ...data } : a));
  save("accounts", accounts);
}
export function deleteAccount(id: string) {
  save("accounts", getAccounts().filter((a) => a.id !== id));
}

// Credit Cards
export function getCreditCards(): CreditCard[] {
  return load("creditCards", []);
}
export function addCreditCard(data: Omit<CreditCard, "id" | "userId">) {
  const cards = getCreditCards();
  cards.push({ ...data, id: generateId(), userId: getUser().id });
  save("creditCards", cards);
}
export function updateCreditCard(id: string, data: Partial<CreditCard>) {
  save("creditCards", getCreditCards().map((c) => (c.id === id ? { ...c, ...data } : c)));
}
export function deleteCreditCard(id: string) {
  save("creditCards", getCreditCards().filter((c) => c.id !== id));
}

// Categories
export function getCategories(): Category[] {
  const cats = load<Category[]>("categories", []);
  if (cats.length === 0) {
    const defaults = [
      ...DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c, id: generateId(), userId: getUser().id })),
      ...DEFAULT_INCOME_CATEGORIES.map((c) => ({ ...c, id: generateId(), userId: getUser().id })),
    ];
    save("categories", defaults);
    return defaults;
  }
  return cats;
}
export function addCategory(data: Omit<Category, "id">) {
  const cats = getCategories();
  cats.push({ ...data, id: generateId() });
  save("categories", cats);
}
export function deleteCategory(id: string) {
  save("categories", getCategories().filter((c) => c.id !== id));
}

// Transactions
export function getTransactions(): Transaction[] {
  return load("transactions", []);
}
export function addTransaction(data: Omit<Transaction, "id" | "userId">) {
  const txns = getTransactions();
  const newTxn = { ...data, id: generateId(), userId: getUser().id };
  txns.push(newTxn);
  save("transactions", txns);

  // Update account balance
  if (data.status === "completed") {
    const accounts = getAccounts();
    const acc = accounts.find((a) => a.id === data.accountId);
    if (acc) {
      if (data.type === "income") acc.balance += data.amount;
      else if (data.type === "expense") acc.balance -= data.amount;
      else if (data.type === "transfer" && data.toAccountId) {
        acc.balance -= data.amount;
        const toAcc = accounts.find((a) => a.id === data.toAccountId);
        if (toAcc) toAcc.balance += data.amount;
      }
      save("accounts", accounts);
    }
  }
  return newTxn;
}
export function updateTransaction(id: string, data: Partial<Transaction>) {
  save("transactions", getTransactions().map((t) => (t.id === id ? { ...t, ...data } : t)));
}
export function deleteTransaction(id: string) {
  const txn = getTransactions().find((t) => t.id === id);
  if (txn && txn.status === "completed") {
    const accounts = getAccounts();
    const acc = accounts.find((a) => a.id === txn.accountId);
    if (acc) {
      if (txn.type === "income") acc.balance -= txn.amount;
      else if (txn.type === "expense") acc.balance += txn.amount;
      save("accounts", accounts);
    }
  }
  save("transactions", getTransactions().filter((t) => t.id !== id));
}

// Budgets
export function getBudgets(): Budget[] {
  return load("budgets", []);
}
export function addBudget(data: Omit<Budget, "id" | "userId">) {
  const budgets = getBudgets();
  budgets.push({ ...data, id: generateId(), userId: getUser().id });
  save("budgets", budgets);
}
export function updateBudget(id: string, data: Partial<Budget>) {
  save("budgets", getBudgets().map((b) => (b.id === id ? { ...b, ...data } : b)));
}
export function deleteBudget(id: string) {
  save("budgets", getBudgets().filter((b) => b.id !== id));
}

// Goals
export function getGoals(): Goal[] {
  return load("goals", []);
}
export function addGoal(data: Omit<Goal, "id" | "userId">) {
  const goals = getGoals();
  goals.push({ ...data, id: generateId(), userId: getUser().id });
  save("goals", goals);
}
export function updateGoal(id: string, data: Partial<Goal>) {
  save("goals", getGoals().map((g) => (g.id === id ? { ...g, ...data } : g)));
}
export function deleteGoal(id: string) {
  save("goals", getGoals().filter((g) => g.id !== id));
}

// Investments
export function getInvestments(): Investment[] {
  return load("investments", []);
}
export function addInvestment(data: Omit<Investment, "id" | "userId">) {
  const invs = getInvestments();
  invs.push({ ...data, id: generateId(), userId: getUser().id });
  save("investments", invs);
}
export function deleteInvestment(id: string) {
  save("investments", getInvestments().filter((i) => i.id !== id));
}

// ============ PJ STORE ============

// Clients
export function getClients(): Client[] {
  return load("clients", []);
}
export function addClient(data: Omit<Client, "id" | "userId">) {
  const clients = getClients();
  clients.push({ ...data, id: generateId(), userId: getUser().id });
  save("clients", clients);
}
export function updateClient(id: string, data: Partial<Client>) {
  save("clients", getClients().map((c) => (c.id === id ? { ...c, ...data } : c)));
}
export function deleteClient(id: string) {
  save("clients", getClients().filter((c) => c.id !== id));
}

// Suppliers
export function getSuppliers(): Supplier[] {
  return load("suppliers", []);
}
export function addSupplier(data: Omit<Supplier, "id" | "userId">) {
  const suppliers = getSuppliers();
  suppliers.push({ ...data, id: generateId(), userId: getUser().id });
  save("suppliers", suppliers);
}
export function updateSupplier(id: string, data: Partial<Supplier>) {
  save("suppliers", getSuppliers().map((s) => (s.id === id ? { ...s, ...data } : s)));
}
export function deleteSupplier(id: string) {
  save("suppliers", getSuppliers().filter((s) => s.id !== id));
}

// Receivables
export function getReceivables(): Receivable[] {
  return load("receivables", []);
}
export function addReceivable(data: Omit<Receivable, "id" | "userId">) {
  const items = getReceivables();
  items.push({ ...data, id: generateId(), userId: getUser().id });
  save("receivables", items);
}
export function updateReceivable(id: string, data: Partial<Receivable>) {
  save("receivables", getReceivables().map((r) => (r.id === id ? { ...r, ...data } : r)));
}
export function deleteReceivable(id: string) {
  save("receivables", getReceivables().filter((r) => r.id !== id));
}

// Payables
export function getPayables(): Payable[] {
  return load("payables", []);
}
export function addPayable(data: Omit<Payable, "id" | "userId">) {
  const items = getPayables();
  items.push({ ...data, id: generateId(), userId: getUser().id });
  save("payables", items);
}
export function updatePayable(id: string, data: Partial<Payable>) {
  save("payables", getPayables().map((p) => (p.id === id ? { ...p, ...data } : p)));
}
export function deletePayable(id: string) {
  save("payables", getPayables().filter((p) => p.id !== id));
}

// Cost Centers
export function getCostCenters(): CostCenter[] {
  return load("costCenters", []);
}
export function addCostCenter(data: Omit<CostCenter, "id" | "userId">) {
  const items = getCostCenters();
  items.push({ ...data, id: generateId(), userId: getUser().id });
  save("costCenters", items);
}
export function deleteCostCenter(id: string) {
  save("costCenters", getCostCenters().filter((c) => c.id !== id));
}

// ============ SEED DATA ============
export function seedDemoData() {
  if (getAccounts().length > 0) return;

  startBatch();

  // Accounts
  const acc1 = { name: "Nubank", type: "checking" as const, balance: 8450.32, initialBalance: 5000, color: "#7C3AED", icon: "🏦", institution: "Nubank", archived: false };
  const acc2 = { name: "Carteira", type: "wallet" as const, balance: 350.00, initialBalance: 0, color: "#F97316", icon: "👛", archived: false };
  const acc3 = { name: "Poupança", type: "savings" as const, balance: 15000.00, initialBalance: 10000, color: "#22C55E", icon: "🐷", institution: "Banco do Brasil", archived: false };
  addAccount(acc1);
  addAccount(acc2);
  addAccount(acc3);

  const accounts = getAccounts();
  const categories = getCategories();

  const salaryCategory = categories.find((c) => c.name === "Salário");
  const foodCategory = categories.find((c) => c.name === "Alimentação");
  const transportCategory = categories.find((c) => c.name === "Transporte");
  const healthCategory = categories.find((c) => c.name === "Saúde");
  const housingCategory = categories.find((c) => c.name === "Moradia");
  const leisureCategory = categories.find((c) => c.name === "Lazer");
  const educationCategory = categories.find((c) => c.name === "Educação");
  const freelanceCategory = categories.find((c) => c.name === "Freelance");

  // Transactions for the current month
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const txns: Omit<Transaction, "id" | "userId">[] = [
    { type: "income", amount: 7500, date: new Date(year, month, 5).toISOString(), accountId: accounts[0].id, categoryId: salaryCategory!.id, description: "Salário mensal", recurrence: "monthly", status: "completed" },
    { type: "income", amount: 2200, date: new Date(year, month, 12).toISOString(), accountId: accounts[0].id, categoryId: freelanceCategory!.id, description: "Projeto freelance", recurrence: "none", status: "completed" },
    { type: "expense", amount: 1800, date: new Date(year, month, 1).toISOString(), accountId: accounts[0].id, categoryId: housingCategory!.id, description: "Aluguel", recurrence: "monthly", status: "completed" },
    { type: "expense", amount: 450, date: new Date(year, month, 3).toISOString(), accountId: accounts[0].id, categoryId: foodCategory!.id, description: "Supermercado", recurrence: "none", status: "completed" },
    { type: "expense", amount: 89.90, date: new Date(year, month, 5).toISOString(), accountId: accounts[0].id, categoryId: transportCategory!.id, description: "Combustível", recurrence: "none", status: "completed" },
    { type: "expense", amount: 250, date: new Date(year, month, 8).toISOString(), accountId: accounts[0].id, categoryId: healthCategory!.id, description: "Plano de saúde", recurrence: "monthly", status: "completed" },
    { type: "expense", amount: 150, date: new Date(year, month, 10).toISOString(), accountId: accounts[1].id, categoryId: leisureCategory!.id, description: "Cinema e jantar", recurrence: "none", status: "completed" },
    { type: "expense", amount: 320, date: new Date(year, month, 14).toISOString(), accountId: accounts[0].id, categoryId: foodCategory!.id, description: "Restaurantes", recurrence: "none", status: "completed" },
    { type: "expense", amount: 199, date: new Date(year, month, 15).toISOString(), accountId: accounts[0].id, categoryId: educationCategory!.id, description: "Curso online", recurrence: "monthly", status: "completed" },
    { type: "expense", amount: 67.50, date: new Date(year, month, 16).toISOString(), accountId: accounts[0].id, categoryId: transportCategory!.id, description: "Uber", recurrence: "none", status: "completed" },
    { type: "expense", amount: 180, date: new Date(year, month, 18).toISOString(), accountId: accounts[0].id, categoryId: foodCategory!.id, description: "iFood / Delivery", recurrence: "none", status: "completed" },
    { type: "expense", amount: 45, date: new Date(year, month, 20).toISOString(), accountId: accounts[1].id, categoryId: leisureCategory!.id, description: "Streaming", recurrence: "monthly", status: "completed" },
  ];

  txns.forEach((t) => addTransaction(t));

  // Budgets
  const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
  [
    { categoryId: foodCategory!.id, amount: 1200, spent: 950 },
    { categoryId: transportCategory!.id, amount: 500, spent: 157.40 },
    { categoryId: healthCategory!.id, amount: 400, spent: 250 },
    { categoryId: leisureCategory!.id, amount: 300, spent: 195 },
    { categoryId: housingCategory!.id, amount: 2000, spent: 1800 },
    { categoryId: educationCategory!.id, amount: 300, spent: 199 },
  ].forEach((b) => addBudget({ ...b, month: monthStr }));

  // Goals
  addGoal({ name: "Reserva de emergência", targetAmount: 30000, currentAmount: 15000, icon: "🛡️", color: "#22C55E" });
  addGoal({ name: "Viagem Europa", targetAmount: 20000, currentAmount: 6500, deadline: "2026-12-31", icon: "✈️", color: "#3B82F6" });
  addGoal({ name: "MacBook novo", targetAmount: 12000, currentAmount: 4800, deadline: "2026-08-01", icon: "💻", color: "#8B5CF6" });

  // PJ data
  addClient({ name: "Tech Solutions Ltda", document: "12.345.678/0001-90", email: "contato@techsolutions.com", phone: "(11) 99999-1234", active: true });
  addClient({ name: "Digital Corp", document: "98.765.432/0001-10", email: "financeiro@digitalcorp.com", active: true });
  addClient({ name: "Maria Silva MEI", document: "123.456.789-00", email: "maria@email.com", active: true });

  addSupplier({ name: "AWS", document: "00.000.000/0001-00", email: "billing@aws.com", active: true });
  addSupplier({ name: "Algar Telecom", document: "11.111.111/0001-11", email: "comercial@algar.com", active: true });

  const clients = getClients();
  addReceivable({ clientId: clients[0].id, amount: 5000, amountReceived: 5000, issueDate: new Date(year, month, 1).toISOString(), dueDate: new Date(year, month, 15).toISOString(), description: "Projeto web", status: "received" });
  addReceivable({ clientId: clients[1].id, amount: 8500, amountReceived: 0, issueDate: new Date(year, month, 10).toISOString(), dueDate: new Date(year, month, 25).toISOString(), description: "Consultoria mensal", status: "open" });
  addReceivable({ clientId: clients[2].id, amount: 1200, amountReceived: 0, issueDate: new Date(year, month - 1, 20).toISOString(), dueDate: new Date(year, month, 5).toISOString(), description: "Design de logo", status: "overdue" });

  const suppliers = getSuppliers();
  addPayable({ supplierId: suppliers[0].id, amount: 890, amountPaid: 890, issueDate: new Date(year, month, 1).toISOString(), dueDate: new Date(year, month, 10).toISOString(), description: "Servidor cloud", status: "paid" });
  addPayable({ supplierId: suppliers[1].id, amount: 350, amountPaid: 0, issueDate: new Date(year, month, 5).toISOString(), dueDate: new Date(year, month, 20).toISOString(), description: "Internet empresarial", status: "open" });

  addCostCenter({ name: "Operações", description: "Custos operacionais gerais", active: true });
  addCostCenter({ name: "Marketing", description: "Investimentos em marketing", active: true });
  addCostCenter({ name: "Desenvolvimento", description: "Equipe de desenvolvimento", active: true });

  endBatch();
}
