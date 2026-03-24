"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { useStore } from "@/hooks/useStore";
import {
  getAccounts, getTransactions, getBudgets, getGoals, getCategories,
} from "@/lib/store";
import { formatCurrency, getMonthYear, percentOf, cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Wallet, Target, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const COLORS = ["#4F6EF7", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316"];

export default function DashboardPage() {
  const accounts = useStore(getAccounts);
  const transactions = useStore(getTransactions);
  const budgets = useStore(getBudgets);
  const goals = useStore(getGoals);
  const categories = useStore(getCategories);

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
  const currentMonth = getMonthYear();
  const monthTxns = transactions.filter((t) => getMonthYear(t.date) === currentMonth);
  const totalIncome = monthTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const monthBalance = totalIncome - totalExpense;

  // Chart data - daily balance evolution
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dailyData = Array.from({ length: Math.min(now.getDate(), daysInMonth) }, (_, i) => {
    const day = i + 1;
    const dayStr = String(day).padStart(2, "0");
    const dayTxns = monthTxns.filter((t) => new Date(t.date).getDate() <= day);
    const income = dayTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = dayTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { day: dayStr, receitas: income, despesas: expense, saldo: income - expense };
  });

  // Expense by category for pie chart
  const expenseByCategory = monthTxns
    .filter((t) => t.type === "expense")
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory).map(([catId, amount]) => {
    const cat = categories.find((c) => c.id === catId);
    return { name: cat?.name || "Outros", value: amount, color: cat?.color || "#94A3B8" };
  }).sort((a, b) => b.value - a.value);

  // Recent transactions
  const recentTxns = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);

  return (
    <AppShell>
      <Header title="Dashboard" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">Saldo Total</p>
                <p className="text-lg md:text-2xl font-bold mt-1">{formatCurrency(totalBalance)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Wallet size={20} className="text-accent" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">Receitas do mês</p>
                <p className="text-lg md:text-2xl font-bold mt-1 text-success">{formatCurrency(totalIncome)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp size={20} className="text-success" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">Despesas do mês</p>
                <p className="text-lg md:text-2xl font-bold mt-1 text-danger">{formatCurrency(totalExpense)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-danger/10 flex items-center justify-center">
                <TrendingDown size={20} className="text-danger" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">Balanço do mês</p>
                <p className={cn("text-lg md:text-2xl font-bold mt-1", monthBalance >= 0 ? "text-success" : "text-danger")}>
                  {formatCurrency(monthBalance)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Target size={20} className="text-warning" />
              </div>
            </div>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Area Chart */}
          <Card className="lg:col-span-2">
            <h3 className="text-base font-semibold mb-4">Evolução do mês</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData}>
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 13 }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Area type="monotone" dataKey="receitas" stroke="#22C55E" fill="url(#incomeGradient)" strokeWidth={2} />
                  <Area type="monotone" dataKey="despesas" stroke="#EF4444" fill="url(#expenseGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Pie Chart */}
          <Card>
            <h3 className="text-base font-semibold mb-4">Despesas por categoria</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {pieData.slice(0, 5).map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                    <span className="text-text-secondary">{item.name}</span>
                  </div>
                  <span className="font-medium">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Transactions */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Últimas transações</h3>
            </div>
            <div className="space-y-3">
              {recentTxns.map((txn) => {
                const cat = categories.find((c) => c.id === txn.categoryId);
                const acc = accounts.find((a) => a.id === txn.accountId);
                return (
                  <div key={txn.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-bg flex items-center justify-center text-base">
                      {cat?.icon || "💰"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{txn.description || cat?.name}</div>
                      <div className="text-xs text-text-muted">{acc?.name} · {new Date(txn.date).toLocaleDateString("pt-BR")}</div>
                    </div>
                    <div className={cn("text-sm font-semibold", txn.type === "income" ? "text-success" : "text-danger")}>
                      {txn.type === "income" ? "+" : "-"}{formatCurrency(txn.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Budgets + Goals */}
          <div className="space-y-6">
            {/* Budgets */}
            <Card>
              <h3 className="text-base font-semibold mb-4">Orçamentos do mês</h3>
              <div className="space-y-3">
                {budgets.filter((b) => b.month === currentMonth).slice(0, 5).map((budget) => {
                  const cat = categories.find((c) => c.id === budget.categoryId);
                  const pct = percentOf(budget.spent, budget.amount);
                  return (
                    <div key={budget.id}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-2">
                          <span>{cat?.icon}</span>
                          <span className="font-medium">{cat?.name}</span>
                        </span>
                        <span className="text-text-secondary">
                          {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                        </span>
                      </div>
                      <div className="h-2 bg-bg rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            pct >= 100 ? "bg-danger" : pct >= 80 ? "bg-warning" : "bg-accent"
                          )}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Goals */}
            <Card>
              <h3 className="text-base font-semibold mb-4">Metas</h3>
              <div className="space-y-3">
                {goals.slice(0, 3).map((goal) => {
                  const pct = percentOf(goal.currentAmount, goal.targetAmount);
                  return (
                    <div key={goal.id}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-2">
                          <span>{goal.icon}</span>
                          <span className="font-medium">{goal.name}</span>
                        </span>
                        <span className="text-text-secondary">{pct.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 bg-bg rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-text-muted mt-0.5">
                        <span>{formatCurrency(goal.currentAmount)}</span>
                        <span>{formatCurrency(goal.targetAmount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
