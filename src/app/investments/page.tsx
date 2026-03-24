"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getInvestments, addInvestment, deleteInvestment } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { Plus, TrendingUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { InvestmentType } from "@/types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const TYPE_LABELS: Record<InvestmentType, string> = {
  fixed_income: "Renda Fixa",
  stocks: "Ações",
  reits: "FIIs",
  etfs: "ETFs",
  crypto: "Cripto",
  savings: "Poupança",
  other: "Outro",
};

const TYPE_COLORS: Record<InvestmentType, string> = {
  fixed_income: "#4F6EF7",
  stocks: "#22C55E",
  reits: "#F59E0B",
  etfs: "#8B5CF6",
  crypto: "#EC4899",
  savings: "#14B8A6",
  other: "#94A3B8",
};

export default function InvestmentsPage() {
  const investments = useStore(getInvestments);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", type: "fixed_income" as InvestmentType, investedAmount: "", currentValue: "", applicationDate: new Date().toISOString().split("T")[0] });

  const totalInvested = investments.reduce((s, i) => s + i.investedAmount, 0);
  const totalCurrent = investments.reduce((s, i) => s + i.currentValue, 0);
  const totalReturn = totalCurrent - totalInvested;
  const totalReturnPct = totalInvested > 0 ? ((totalReturn / totalInvested) * 100) : 0;

  // Pie data by type
  const byType = investments.reduce<Record<string, number>>((acc, inv) => {
    acc[inv.type] = (acc[inv.type] || 0) + inv.currentValue;
    return acc;
  }, {});
  const pieData = Object.entries(byType).map(([type, value]) => ({
    name: TYPE_LABELS[type as InvestmentType],
    value,
    color: TYPE_COLORS[type as InvestmentType],
  }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.investedAmount) return;
    const invested = parseFloat(form.investedAmount);
    addInvestment({
      name: form.name,
      type: form.type,
      investedAmount: invested,
      currentValue: parseFloat(form.currentValue) || invested,
      applicationDate: form.applicationDate,
    });
    setShowModal(false);
    setForm({ name: "", type: "fixed_income", investedAmount: "", currentValue: "", applicationDate: new Date().toISOString().split("T")[0] });
  }

  return (
    <AppShell>
      <Header title="Investimentos" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <p className="text-xs text-text-secondary">Patrimônio investido</p>
            <p className="text-xl font-bold mt-1">{formatCurrency(totalInvested)}</p>
          </Card>
          <Card>
            <p className="text-xs text-text-secondary">Valor atual</p>
            <p className="text-xl font-bold mt-1">{formatCurrency(totalCurrent)}</p>
          </Card>
          <Card className="col-span-2 lg:col-span-1">
            <p className="text-xs text-text-secondary">Rentabilidade</p>
            <p className={cn("text-xl font-bold mt-1", totalReturn >= 0 ? "text-success" : "text-danger")}>
              {totalReturn >= 0 ? "+" : ""}{formatCurrency(totalReturn)} ({totalReturnPct.toFixed(1)}%)
            </p>
          </Card>
        </div>

        {/* Chart + List */}
        <div className="grid lg:grid-cols-3 gap-6">
          {pieData.length > 0 && (
            <Card>
              <h3 className="text-base font-semibold mb-3">Distribuição</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                      {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: item.color }} />{item.name}</span>
                    <span className="font-medium">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div className={pieData.length > 0 ? "lg:col-span-2" : "lg:col-span-3"}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-semibold">Seus investimentos</h3>
              <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Adicionar</Button>
            </div>

            {investments.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<TrendingUp size={32} />}
                  title="Nenhum investimento"
                  description="Registre seus investimentos para acompanhar a evolução do seu patrimônio."
                  action={<Button onClick={() => setShowModal(true)}>Adicionar investimento</Button>}
                />
              </Card>
            ) : (
              <div className="space-y-3">
                {investments.map((inv) => {
                  const ret = inv.currentValue - inv.investedAmount;
                  const retPct = inv.investedAmount > 0 ? (ret / inv.investedAmount) * 100 : 0;
                  return (
                    <Card key={inv.id}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white" style={{ background: TYPE_COLORS[inv.type] }}>
                            {inv.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm">{inv.name}</h4>
                            <p className="text-xs text-text-muted">{TYPE_LABELS[inv.type]}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-sm">{formatCurrency(inv.currentValue)}</p>
                          <p className={cn("text-xs font-medium", ret >= 0 ? "text-success" : "text-danger")}>
                            {ret >= 0 ? "+" : ""}{retPct.toFixed(1)}%
                          </p>
                        </div>
                        <button onClick={() => deleteInvestment(inv.id)} className="p-1 ml-2 rounded hover:bg-danger/10 text-text-muted hover:text-danger">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Investimento">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nome" placeholder="Ex: CDB Nubank, PETR4..." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select label="Tipo" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as InvestmentType })} options={Object.entries(TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))} />
          <Input label="Valor investido (R$)" type="number" step="0.01" placeholder="0,00" value={form.investedAmount} onChange={(e) => setForm({ ...form, investedAmount: e.target.value })} required />
          <Input label="Valor atual (R$)" type="number" step="0.01" placeholder="0,00" value={form.currentValue} onChange={(e) => setForm({ ...form, currentValue: e.target.value })} />
          <Input label="Data de aplicação" type="date" value={form.applicationDate} onChange={(e) => setForm({ ...form, applicationDate: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
