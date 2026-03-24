"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getReceivables, getClients, addReceivable, updateReceivable, deleteReceivable } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { Plus, Download, Trash2, Check } from "lucide-react";
import { useState } from "react";
import { ReceivableStatus } from "@/types";

const STATUS_LABELS: Record<ReceivableStatus, string> = { open: "Em aberto", received: "Recebido", overdue: "Vencido", cancelled: "Cancelado" };
const STATUS_COLORS: Record<ReceivableStatus, string> = { open: "text-accent bg-accent/10", received: "text-success bg-success/10", overdue: "text-danger bg-danger/10", cancelled: "text-text-muted bg-bg" };

export default function ReceivablesPage() {
  const receivables = useStore(getReceivables);
  const clients = useStore(getClients);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | ReceivableStatus>("all");
  const [form, setForm] = useState({ clientId: "", amount: "", dueDate: "", description: "" });

  const filtered = receivables
    .filter((r) => filterStatus === "all" || r.status === filterStatus)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const totalOpen = receivables.filter((r) => r.status === "open").reduce((s, r) => s + r.amount, 0);
  const totalOverdue = receivables.filter((r) => r.status === "overdue").reduce((s, r) => s + r.amount, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.clientId || !form.amount || !form.dueDate) return;
    addReceivable({
      clientId: form.clientId,
      amount: parseFloat(form.amount),
      amountReceived: 0,
      issueDate: new Date().toISOString(),
      dueDate: new Date(form.dueDate).toISOString(),
      description: form.description,
      status: "open",
    });
    setShowModal(false);
    setForm({ clientId: "", amount: "", dueDate: "", description: "" });
  }

  return (
    <AppShell>
      <Header title="Contas a Receber" />
      <div className="p-4 md:p-6 space-y-4">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <p className="text-xs text-text-secondary">Em aberto</p>
            <p className="text-xl font-bold text-accent mt-1">{formatCurrency(totalOpen)}</p>
          </Card>
          <Card>
            <p className="text-xs text-text-secondary">Vencidos</p>
            <p className="text-xl font-bold text-danger mt-1">{formatCurrency(totalOverdue)}</p>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="flex bg-bg rounded-xl p-1 border border-border">
            {(["all", "open", "received", "overdue"] as const).map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-1.5 text-xs font-medium rounded-lg transition-all", filterStatus === s ? "bg-accent text-white" : "text-text-secondary")}>
                {s === "all" ? "Todas" : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Nova</Button>
        </div>

        {/* List */}
        <Card padding={false}>
          {filtered.length === 0 ? (
            <EmptyState icon={<Download size={32} />} title="Nenhum recebível" description="Adicione contas a receber para controlar seus recebimentos." action={<Button onClick={() => setShowModal(true)}>Adicionar</Button>} />
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((r) => {
                const client = clients.find((c) => c.id === r.clientId);
                return (
                  <div key={r.id} className="flex items-center gap-3 px-5 py-3 hover:bg-bg/50">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{client?.name || "—"}</div>
                      <div className="text-xs text-text-muted">{r.description} · Vence {new Date(r.dueDate).toLocaleDateString("pt-BR")}</div>
                    </div>
                    <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", STATUS_COLORS[r.status])}>
                      {STATUS_LABELS[r.status]}
                    </span>
                    <span className="text-sm font-semibold w-28 text-right">{formatCurrency(r.amount)}</span>
                    <div className="flex gap-1">
                      {r.status === "open" && (
                        <button onClick={() => updateReceivable(r.id, { status: "received", amountReceived: r.amount })} className="p-1 rounded hover:bg-success/10 text-text-muted hover:text-success" title="Marcar recebido">
                          <Check size={14} />
                        </button>
                      )}
                      <button onClick={() => deleteReceivable(r.id)} className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger">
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

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Recebível">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Cliente" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} options={[{ value: "", label: "Selecione" }, ...clients.map((c) => ({ value: c.id, label: c.name }))]} />
          <Input label="Valor (R$)" type="number" step="0.01" placeholder="0,00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <Input label="Vencimento" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
          <Input label="Descrição" placeholder="Ex: Projeto web" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
