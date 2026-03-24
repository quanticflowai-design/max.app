"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { useStore } from "@/hooks/useStore";
import { getReceivables, getPayables } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function CashFlowPage() {
  const receivables = useStore(getReceivables);
  const payables = useStore(getPayables);

  const now = new Date();
  // Build daily cash flow for current month + next 30 days (60 days total)
  const days = Array.from({ length: 60 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 15 + i);
    const dateStr = date.toISOString().split("T")[0];
    const dayReceivables = receivables.filter((r) => new Date(r.dueDate).toISOString().split("T")[0] === dateStr);
    const dayPayables = payables.filter((p) => new Date(p.dueDate).toISOString().split("T")[0] === dateStr);
    const entradas = dayReceivables.reduce((s, r) => s + r.amount, 0);
    const saidas = dayPayables.reduce((s, p) => s + p.amount, 0);
    return {
      date: date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      entradas,
      saidas,
      liquido: entradas - saidas,
    };
  });

  // Running balance
  let runningBalance = 0;
  const flowData = days.map((d) => {
    runningBalance += d.liquido;
    return { ...d, saldo: runningBalance };
  });

  const totalEntradas = days.reduce((s, d) => s + d.entradas, 0);
  const totalSaidas = days.reduce((s, d) => s + d.saidas, 0);

  return (
    <AppShell>
      <Header title="Fluxo de Caixa" />
      <div className="p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <p className="text-xs text-text-secondary">Entradas previstas</p>
            <p className="text-xl font-bold text-success mt-1">{formatCurrency(totalEntradas)}</p>
          </Card>
          <Card>
            <p className="text-xs text-text-secondary">Saídas previstas</p>
            <p className="text-xl font-bold text-danger mt-1">{formatCurrency(totalSaidas)}</p>
          </Card>
          <Card>
            <p className="text-xs text-text-secondary">Saldo projetado</p>
            <p className={cn("text-xl font-bold mt-1", runningBalance >= 0 ? "text-success" : "text-danger")}>{formatCurrency(runningBalance)}</p>
          </Card>
        </div>

        <Card>
          <h3 className="text-base font-semibold mb-4">Projeção de fluxo de caixa (60 dias)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={flowData}>
                <defs>
                  <linearGradient id="saldoGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F6EF7" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4F6EF7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} interval={4} />
                <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Area type="monotone" dataKey="saldo" name="Saldo acumulado" stroke="#4F6EF7" fill="url(#saldoGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Daily breakdown table */}
        <Card padding={false}>
          <div className="px-5 py-3 border-b border-border">
            <h3 className="text-base font-semibold">Detalhamento diário</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-text-secondary">
                  <th className="text-left px-5 py-2 font-medium">Data</th>
                  <th className="text-right px-5 py-2 font-medium">Entradas</th>
                  <th className="text-right px-5 py-2 font-medium">Saídas</th>
                  <th className="text-right px-5 py-2 font-medium">Líquido</th>
                  <th className="text-right px-5 py-2 font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {flowData.filter((d) => d.entradas > 0 || d.saidas > 0).map((d, i) => (
                  <tr key={i} className="border-b border-border-light hover:bg-bg/50">
                    <td className="px-5 py-2">{d.date}</td>
                    <td className="px-5 py-2 text-right text-success">{d.entradas > 0 ? formatCurrency(d.entradas) : "—"}</td>
                    <td className="px-5 py-2 text-right text-danger">{d.saidas > 0 ? formatCurrency(d.saidas) : "—"}</td>
                    <td className={cn("px-5 py-2 text-right font-medium", d.liquido >= 0 ? "text-success" : "text-danger")}>{formatCurrency(d.liquido)}</td>
                    <td className={cn("px-5 py-2 text-right font-medium", d.saldo >= 0 ? "text-text-primary" : "text-danger")}>{formatCurrency(d.saldo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
