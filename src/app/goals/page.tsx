"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getGoals, addGoal, updateGoal, deleteGoal } from "@/lib/store";
import { formatCurrency, percentOf, cn } from "@/lib/utils";
import { Plus, Trophy, Trash2, PiggyBank } from "lucide-react";
import { useState } from "react";

export default function GoalsPage() {
  const goals = useStore(getGoals);
  const [showModal, setShowModal] = useState(false);
  const [depositModal, setDepositModal] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [form, setForm] = useState({ name: "", targetAmount: "", deadline: "", icon: "🎯", color: "#4F6EF7" });

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalCurrent = goals.reduce((s, g) => s + g.currentAmount, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.targetAmount) return;
    addGoal({
      name: form.name,
      targetAmount: parseFloat(form.targetAmount),
      currentAmount: 0,
      deadline: form.deadline || undefined,
      icon: form.icon,
      color: form.color,
    });
    setShowModal(false);
    setForm({ name: "", targetAmount: "", deadline: "", icon: "🎯", color: "#4F6EF7" });
  }

  function handleDeposit(goalId: string) {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return;
    const goal = goals.find((g) => g.id === goalId);
    if (goal) {
      updateGoal(goalId, { currentAmount: goal.currentAmount + amount });
    }
    setDepositModal(null);
    setDepositAmount("");
  }

  const icons = ["🎯", "🛡️", "✈️", "💻", "🏠", "🚗", "📚", "💍", "🎓", "🏖️", "💰", "🎮"];

  return (
    <AppShell>
      <Header title="Metas" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Summary */}
        <Card className="bg-gradient-to-br from-accent to-primary text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Total guardado</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(totalCurrent)}</p>
              <p className="text-sm text-white/60 mt-1">
                de {formatCurrency(totalTarget)} em {goals.length} meta{goals.length !== 1 ? "s" : ""}
              </p>
            </div>
            <PiggyBank size={48} className="text-white/20" />
          </div>
          {totalTarget > 0 && (
            <div className="mt-4">
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all" style={{ width: `${Math.min(percentOf(totalCurrent, totalTarget), 100)}%` }} />
              </div>
              <p className="text-xs text-white/60 mt-1 text-right">{percentOf(totalCurrent, totalTarget).toFixed(0)}%</p>
            </div>
          )}
        </Card>

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Suas metas</h2>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Nova meta</Button>
        </div>

        {goals.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Trophy size={32} />}
              title="Nenhuma meta criada"
              description="Crie metas financeiras para acompanhar seu progresso rumo aos seus objetivos."
              action={<Button onClick={() => setShowModal(true)}>Criar meta</Button>}
            />
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {goals.map((goal) => {
              const pct = percentOf(goal.currentAmount, goal.targetAmount);
              const completed = pct >= 100;
              return (
                <Card key={goal.id} className="hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-bg flex items-center justify-center text-2xl">
                        {goal.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold">{goal.name}</h3>
                        {goal.deadline && (
                          <p className="text-xs text-text-muted">
                            até {new Date(goal.deadline).toLocaleDateString("pt-BR")}
                          </p>
                        )}
                      </div>
                    </div>
                    <button onClick={() => deleteGoal(goal.id)} className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger">
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-text-secondary">{formatCurrency(goal.currentAmount)}</span>
                      <span className="font-semibold">{formatCurrency(goal.targetAmount)}</span>
                    </div>
                    <div className="h-3 bg-bg rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", completed ? "bg-success" : "bg-accent")}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    <p className={cn("text-xs mt-1 text-right font-medium", completed ? "text-success" : "text-text-muted")}>
                      {completed ? "Meta atingida!" : `${pct.toFixed(0)}%`}
                    </p>
                  </div>

                  {!completed && (
                    <Button variant="secondary" size="sm" className="w-full" onClick={() => setDepositModal(goal.id)}>
                      Depositar
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* New Goal Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nova Meta">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-text-primary mb-2 block">Ícone</label>
            <div className="flex flex-wrap gap-2">
              {icons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setForm({ ...form, icon })}
                  className={cn(
                    "w-10 h-10 rounded-xl text-lg flex items-center justify-center transition-all",
                    form.icon === icon ? "bg-accent/10 ring-2 ring-accent" : "bg-bg hover:bg-border-light"
                  )}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
          <Input label="Nome da meta" placeholder="Ex: Viagem para Europa" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Valor alvo (R$)" type="number" step="0.01" min="0" placeholder="0,00" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} required />
          <Input label="Data limite (opcional)" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Criar meta</Button>
          </div>
        </form>
      </Modal>

      {/* Deposit Modal */}
      <Modal open={!!depositModal} onClose={() => setDepositModal(null)} title="Depositar na meta" size="sm">
        <div className="space-y-4">
          <Input label="Valor (R$)" type="number" step="0.01" min="0" placeholder="0,00" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} />
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setDepositModal(null)}>Cancelar</Button>
            <Button className="flex-1" onClick={() => depositModal && handleDeposit(depositModal)}>Depositar</Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
