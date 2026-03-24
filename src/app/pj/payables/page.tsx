"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getPayables, getSuppliers, addPayable, updatePayable, deletePayable } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { Plus, Upload, Trash2, Check } from "lucide-react";
import { useState } from "react";
import { PayableStatus } from "@/types";

const STATUS_LABELS: Record<PayableStatus, string> = { open: "Em aberto", paid: "Pago", overdue: "Vencido", cancelled: "Cancelado" };
const STATUS_COLORS: Record<PayableStatus, string> = { open: "text-accent bg-accent/10", paid: "text-success bg-success/10", overdue: "text-danger bg-danger/10", cancelled: "text-text-muted bg-bg" };

export default function PayablesPage() {
  const payables = useStore(getPayables);
  const suppliers = useStore(getSuppliers);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | PayableStatus>("all");
  const [form, setForm] = useState({ supplierId: "", amount: "", dueDate: "", description: "" });

  const filtered = payables
    .filter((p) => filterStatus === "all" || p.status === filterStatus)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const totalOpen = payables.filter((p) => p.status === "open").reduce((s, p) => s + p.amount, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.supplierId || !form.amount || !form.dueDate) return;
    addPayable({
      supplierId: form.supplierId,
      amount: parseFloat(form.amount),
      amountPaid: 0,
      issueDate: new Date().toISOString(),
      dueDate: new Date(form.dueDate).toISOString(),
      description: form.description,
      status: "open",
    });
    setShowModal(false);
    setForm({ supplierId: "", amount: "", dueDate: "", description: "" });
  }

  return (
    <AppShell>
      <Header title="Contas a Pagar" />
      <div className="p-4 md:p-6 space-y-4">
        <Card>
          <p className="text-xs text-text-secondary">Total em aberto</p>
          <p className="text-2xl font-bold text-danger mt-1">{formatCurrency(totalOpen)}</p>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="flex bg-bg rounded-xl p-1 border border-border">
            {(["all", "open", "paid", "overdue"] as const).map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-1.5 text-xs font-medium rounded-lg transition-all", filterStatus === s ? "bg-accent text-white" : "text-text-secondary")}>
                {s === "all" ? "Todas" : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Nova</Button>
        </div>

        <Card padding={false}>
          {filtered.length === 0 ? (
            <EmptyState icon={<Upload size={32} />} title="Nenhuma conta" description="Adicione contas a pagar para organizar seus pagamentos." action={<Button onClick={() => setShowModal(true)}>Adicionar</Button>} />
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((p) => {
                const supplier = suppliers.find((s) => s.id === p.supplierId);
                return (
                  <div key={p.id} className="flex items-center gap-3 px-5 py-3 hover:bg-bg/50">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{supplier?.name || "—"}</div>
                      <div className="text-xs text-text-muted">{p.description} · Vence {new Date(p.dueDate).toLocaleDateString("pt-BR")}</div>
                    </div>
                    <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", STATUS_COLORS[p.status])}>
                      {STATUS_LABELS[p.status]}
                    </span>
                    <span className="text-sm font-semibold w-28 text-right">{formatCurrency(p.amount)}</span>
                    <div className="flex gap-1">
                      {p.status === "open" && (
                        <button onClick={() => updatePayable(p.id, { status: "paid", amountPaid: p.amount })} className="p-1 rounded hover:bg-success/10 text-text-muted hover:text-success" title="Marcar pago">
                          <Check size={14} />
                        </button>
                      )}
                      <button onClick={() => deletePayable(p.id)} className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nova Conta a Pagar">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Fornecedor" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} options={[{ value: "", label: "Selecione" }, ...suppliers.map((s) => ({ value: s.id, label: s.name }))]} />
          <Input label="Valor (R$)" type="number" step="0.01" placeholder="0,00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <Input label="Vencimento" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
          <Input label="Descrição" placeholder="Ex: Servidor cloud" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
