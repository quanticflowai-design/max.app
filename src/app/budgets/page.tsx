"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getBudgets, getCategories, getTransactions, addBudget, deleteBudget } from "@/lib/store";
import { formatCurrency, getMonthYear, percentOf, cn } from "@/lib/utils";
import { MONTHS_PT } from "@/lib/constants";
import { Plus, Target, Trash2 } from "lucide-react";
import { useState } from "react";

export default function BudgetsPage() {
  const budgets = useStore(getBudgets);
  const categories = useStore(getCategories);
  const transactions = useStore(getTransactions);
  const currentMonth = getMonthYear();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ categoryId: "", amount: "" });

  const monthBudgets = budgets.filter((b) => b.month === currentMonth);
  const expenseCategories = categories.filter((c) => c.type === "expense");

  // Calculate actual spent for each budget
  const monthTxns = transactions.filter((t) => getMonthYear(t.date) === currentMonth && t.type === "expense");
  const budgetsWithSpent = monthBudgets.map((b) => {
    const spent = monthTxns.filter((t) => t.categoryId === b.categoryId).reduce((s, t) => s + t.amount, 0);
    return { ...b, spent: Math.max(b.spent, spent) };
  });

  const totalBudget = budgetsWithSpent.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgetsWithSpent.reduce((s, b) => s + b.spent, 0);
  const totalPct = percentOf(totalSpent, totalBudget);

  const now = new Date();
  const monthName = MONTHS_PT[now.getMonth()];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.categoryId || !form.amount) return;
    addBudget({
      categoryId: form.categoryId,
      amount: parseFloat(form.amount),
      spent: 0,
      month: currentMonth,
    });
    setShowModal(false);
    setForm({ categoryId: "", amount: "" });
  }

  return (
    <AppShell>
      <Header title="Orçamentos" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Summary */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Orçamento de {monthName}</h2>
              <p className="text-sm text-text-secondary">
                {formatCurrency(totalSpent)} de {formatCurrency(totalBudget)} gastos
              </p>
            </div>
            <div className={cn(
              "text-2xl font-bold",
              totalPct >= 100 ? "text-danger" : totalPct >= 80 ? "text-warning" : "text-success"
            )}>
              {totalPct.toFixed(0)}%
            </div>
          </div>
          <div className="h-3 bg-bg rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                totalPct >= 100 ? "bg-danger" : totalPct >= 80 ? "bg-warning" : "bg-accent"
              )}
              style={{ width: `${Math.min(totalPct, 100)}%` }}
            />
          </div>
        </Card>

        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Categorias</h2>
          <Button onClick={() => setShowModal(true)} size="sm">
            <Plus size={16} /> Adicionar
          </Button>
        </div>

        {/* Budgets list */}
        {budgetsWithSpent.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Target size={32} />}
              title="Nenhum orçamento definido"
              description="Defina limites de gasto por categoria para controlar melhor suas despesas."
              action={<Button onClick={() => setShowModal(true)}>Criar orçamento</Button>}
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {budgetsWithSpent.map((budget) => {
              const cat = categories.find((c) => c.id === budget.categoryId);
              const pct = percentOf(budget.spent, budget.amount);
              const remaining = budget.amount - budget.spent;
              return (
                <Card key={budget.id}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center text-lg">
                        {cat?.icon || "📋"}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{cat?.name || "Categoria"}</h3>
                        <p className="text-xs text-text-muted">
                          {remaining >= 0
                            ? `Resta ${formatCurrency(remaining)}`
                            : `Excedido em ${formatCurrency(Math.abs(remaining))}`
                          }
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("text-sm font-bold", pct >= 100 ? "text-danger" : pct >= 80 ? "text-warning" : "text-text-primary")}>
                        {pct.toFixed(0)}%
                      </span>
                      <button onClick={() => deleteBudget(budget.id)} className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="h-2.5 bg-bg rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", pct >= 100 ? "bg-danger" : pct >= 80 ? "bg-warning" : "bg-accent")}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-text-muted mt-1.5">
                    <span>{formatCurrency(budget.spent)}</span>
                    <span>{formatCurrency(budget.amount)}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Orçamento">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Categoria"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            options={[
              { value: "", label: "Selecione a categoria" },
              ...expenseCategories.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })),
            ]}
          />
          <Input label="Limite mensal (R$)" type="number" step="0.01" min="0" placeholder="0,00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
