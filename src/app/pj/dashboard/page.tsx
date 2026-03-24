"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { useStore } from "@/hooks/useStore";
import { getReceivables, getPayables, getClients } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle, Users, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { MONTHS_PT } from "@/lib/constants";

export default function PJDashboardPage() {
  const receivables = useStore(getReceivables);
  const payables = useStore(getPayables);
  const clients = useStore(getClients);

  const totalReceivable = receivables.filter((r) => r.status === "open").reduce((s, r) => s + (r.amount - r.amountReceived), 0);
  const totalPayable = payables.filter((p) => p.status === "open").reduce((s, p) => s + (p.amount - p.amountPaid), 0);
  const overdueReceivables = receivables.filter((r) => r.status === "overdue");
  const overdueTotal = overdueReceivables.reduce((s, r) => s + (r.amount - r.amountReceived), 0);
  const totalReceived = receivables.filter((r) => r.status === "received").reduce((s, r) => s + r.amountReceived, 0);
  const totalPaid = payables.filter((p) => p.status === "paid").reduce((s, p) => s + p.amountPaid, 0);
  const cashBalance = totalReceived - totalPaid;

  // Monthly cash flow chart
  const now = new Date();
  const monthlyFlow = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const mReceivables = receivables.filter((r) => {
      const d = new Date(r.dueDate);
      return d >= date && d <= monthEnd;
    });
    const mPayables = payables.filter((p) => {
      const d = new Date(p.dueDate);
      return d >= date && d <= monthEnd;
    });
    return {
      month: MONTHS_PT[date.getMonth()].slice(0, 3),
      recebimentos: mReceivables.reduce((s, r) => s + r.amount, 0),
      pagamentos: mPayables.reduce((s, p) => s + p.amount, 0),
    };
  });

  // Top clients
  const clientRevenue = receivables
    .filter((r) => r.status === "received")
    .reduce<Record<string, number>>((acc, r) => {
      acc[r.clientId] = (acc[r.clientId] || 0) + r.amountReceived;
      return acc;
    }, {});
  const topClients = Object.entries(clientRevenue)
    .map(([id, revenue]) => ({ client: clients.find((c) => c.id === id), revenue }))
    .filter((c) => c.client)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <AppShell>
      <Header title="Dashboard Empresarial" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">A Receber</p>
                <p className="text-lg md:text-2xl font-bold mt-1 text-success">{formatCurrency(totalReceivable)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp size={20} className="text-success" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">A Pagar</p>
                <p className="text-lg md:text-2xl font-bold mt-1 text-danger">{formatCurrency(totalPayable)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-danger/10 flex items-center justify-center">
                <TrendingDown size={20} className="text-danger" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">Saldo Projetado</p>
                <p className={cn("text-lg md:text-2xl font-bold mt-1", cashBalance >= 0 ? "text-success" : "text-danger")}>
                  {formatCurrency(cashBalance)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <DollarSign size={20} className="text-accent" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs md:text-sm text-text-secondary">Inadimplentes</p>
                <p className="text-lg md:text-2xl font-bold mt-1 text-warning">{formatCurrency(overdueTotal)}</p>
                <p className="text-xs text-text-muted mt-0.5">{overdueReceivables.length} título{overdueReceivables.length !== 1 ? "s" : ""}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <AlertTriangle size={20} className="text-warning" />
              </div>
            </div>
          </Card>
        </div>

        {/* Chart */}
        <Card>
          <h3 className="text-base font-semibold mb-4">Fluxo de Caixa (6 meses)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFlow}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Bar dataKey="recebimentos" name="Recebimentos" fill="#22C55E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pagamentos" name="Pagamentos" fill="#EF4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent receivables */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Próximos recebimentos</h3>
              <Clock size={18} className="text-text-muted" />
            </div>
            <div className="space-y-3">
              {receivables
                .filter((r) => r.status === "open")
                .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                .slice(0, 5)
                .map((r) => {
                  const client = clients.find((c) => c.id === r.clientId);
                  return (
                    <div key={r.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{client?.name || "—"}</p>
                        <p className="text-xs text-text-muted">{r.description} · Vence {new Date(r.dueDate).toLocaleDateString("pt-BR")}</p>
                      </div>
                      <span className="text-sm font-semibold text-success">{formatCurrency(r.amount)}</span>
                    </div>
                  );
                })}
            </div>
          </Card>

          {/* Top clients */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Top Clientes</h3>
              <Users size={18} className="text-text-muted" />
            </div>
            <div className="space-y-3">
              {topClients.map(({ client, revenue }, i) => (
                <div key={client!.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{client!.name}</p>
                    <p className="text-xs text-text-muted">{client!.document}</p>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(revenue)}</span>
                </div>
              ))}
              {topClients.length === 0 && (
                <p className="text-sm text-text-muted text-center py-4">Nenhum recebimento registrado</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
