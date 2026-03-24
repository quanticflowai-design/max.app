"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { useStore } from "@/hooks/useStore";
import { getTransactions, getCategories, getAccounts } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { MONTHS_PT } from "@/lib/constants";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

export default function ReportsPage() {
  const transactions = useStore(getTransactions);
  const categories = useStore(getCategories);
  const accounts = useStore(getAccounts);

  const now = new Date();

  // Monthly data (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const monthTxns = transactions.filter((t) => {
      const td = new Date(t.date);
      return td.getFullYear() === date.getFullYear() && td.getMonth() === date.getMonth();
    });
    const income = monthTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = monthTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return {
      month: MONTHS_PT[date.getMonth()].slice(0, 3),
      receitas: income,
      despesas: expense,
      saldo: income - expense,
    };
  });

  // Expense by category (current month)
  const currentMonthTxns = transactions.filter((t) => {
    const td = new Date(t.date);
    return td.getFullYear() === now.getFullYear() && td.getMonth() === now.getMonth() && t.type === "expense";
  });

  const expenseByCategory = currentMonthTxns.reduce<Record<string, number>>((acc, t) => {
    acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
    return acc;
  }, {});

  const pieData = Object.entries(expenseByCategory)
    .map(([catId, amount]) => {
      const cat = categories.find((c) => c.id === catId);
      return { name: cat?.name || "Outros", value: amount, color: cat?.color || "#94A3B8" };
    })
    .sort((a, b) => b.value - a.value);

  const totalExpenseMonth = currentMonthTxns.reduce((s, t) => s + t.amount, 0);

  // Balance evolution
  const balanceData = monthlyData.map((m, i) => ({
    ...m,
    patrimonio: monthlyData.slice(0, i + 1).reduce((s, d) => s + d.saldo, 0) + accounts.reduce((s, a) => s + a.initialBalance, 0),
  }));

  return (
    <AppShell>
      <Header title="Relatórios" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Monthly comparison */}
        <Card>
          <h3 className="text-base font-semibold mb-4">Receitas vs Despesas (últimos 6 meses)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Bar dataKey="receitas" name="Receitas" fill="#22C55E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="despesas" name="Despesas" fill="#EF4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Pie chart */}
          <Card>
            <h3 className="text-base font-semibold mb-4">Despesas por categoria ({MONTHS_PT[now.getMonth()]})</h3>
            {pieData.length > 0 ? (
              <>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                        {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-3">
                  {pieData.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                        <span className="text-text-secondary">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{formatCurrency(item.value)}</span>
                        <span className="text-xs text-text-muted w-10 text-right">
                          {((item.value / totalExpenseMonth) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-text-muted text-center py-8">Sem despesas no mês atual</p>
            )}
          </Card>

          {/* Balance evolution */}
          <Card>
            <h3 className="text-base font-semibold mb-4">Evolução patrimonial</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={balanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                  <Line type="monotone" dataKey="patrimonio" name="Patrimônio" stroke="#4F6EF7" strokeWidth={3} dot={{ fill: "#4F6EF7", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
