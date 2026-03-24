"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { useStore } from "@/hooks/useStore";
import { getReceivables, getPayables, getClients, getSuppliers } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function PJReportsPage() {
  const receivables = useStore(getReceivables);
  const payables = useStore(getPayables);
  const clients = useStore(getClients);
  const suppliers = useStore(getSuppliers);

  // Aging report - receivables
  const now = new Date();
  const agingBuckets = [
    { label: "A vencer", min: 0, max: Infinity, future: true },
    { label: "1-30 dias", min: 1, max: 30, future: false },
    { label: "31-60 dias", min: 31, max: 60, future: false },
    { label: "61-90 dias", min: 61, max: 90, future: false },
    { label: "90+ dias", min: 91, max: Infinity, future: false },
  ];

  const openReceivables = receivables.filter((r) => r.status === "open" || r.status === "overdue");
  const agingData = agingBuckets.map((bucket) => {
    const items = openReceivables.filter((r) => {
      const due = new Date(r.dueDate);
      const daysOverdue = Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      if (bucket.future) return daysOverdue < 0;
      return daysOverdue >= bucket.min && daysOverdue <= bucket.max;
    });
    return {
      faixa: bucket.label,
      valor: items.reduce((s, r) => s + (r.amount - r.amountReceived), 0),
      quantidade: items.length,
    };
  });

  // Revenue by client
  const revenueByClient = clients.map((c) => {
    const cRec = receivables.filter((r) => r.clientId === c.id);
    return {
      name: c.name.length > 15 ? c.name.slice(0, 15) + "..." : c.name,
      faturado: cRec.reduce((s, r) => s + r.amount, 0),
      recebido: cRec.filter((r) => r.status === "received").reduce((s, r) => s + r.amountReceived, 0),
    };
  }).filter((c) => c.faturado > 0).sort((a, b) => b.faturado - a.faturado);

  // Expenses by supplier
  const expenseBySupplier = suppliers.map((s) => {
    const sPays = payables.filter((p) => p.supplierId === s.id);
    return {
      name: s.name.length > 15 ? s.name.slice(0, 15) + "..." : s.name,
      total: sPays.reduce((sum, p) => sum + p.amount, 0),
      pago: sPays.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amountPaid, 0),
    };
  }).filter((s) => s.total > 0).sort((a, b) => b.total - a.total);

  return (
    <AppShell>
      <Header title="Relatórios PJ" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Aging */}
        <Card>
          <h3 className="text-base font-semibold mb-4">Aging de Recebíveis</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="faixa" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="valor" name="Valor" fill="#4F6EF7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Revenue by client */}
          <Card>
            <h3 className="text-base font-semibold mb-4">Faturamento por Cliente</h3>
            {revenueByClient.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByClient} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: "#94A3B8" }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} width={120} />
                    <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="faturado" name="Faturado" fill="#4F6EF7" radius={[0, 6, 6, 0]} />
                    <Bar dataKey="recebido" name="Recebido" fill="#22C55E" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-text-muted text-center py-8">Sem dados</p>
            )}
          </Card>

          {/* Expenses by supplier */}
          <Card>
            <h3 className="text-base font-semibold mb-4">Despesas por Fornecedor</h3>
            {expenseBySupplier.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expenseBySupplier} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: "#94A3B8" }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} width={120} />
                    <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="total" name="Total" fill="#EF4444" radius={[0, 6, 6, 0]} />
                    <Bar dataKey="pago" name="Pago" fill="#F59E0B" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-text-muted text-center py-8">Sem dados</p>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
