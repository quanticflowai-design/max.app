"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getClients, getReceivables, addClient, deleteClient } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";
import { Plus, Users, Trash2 } from "lucide-react";
import { useState } from "react";

export default function ClientsPage() {
  const clients = useStore(getClients);
  const receivables = useStore(getReceivables);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", document: "", email: "", phone: "" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    addClient({ name: form.name, document: form.document, email: form.email, phone: form.phone, active: true });
    setShowModal(false);
    setForm({ name: "", document: "", email: "", phone: "" });
  }

  return (
    <AppShell>
      <Header title="Clientes" />
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-text-secondary">{clients.length} cliente{clients.length !== 1 ? "s" : ""} cadastrado{clients.length !== 1 ? "s" : ""}</p>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Novo cliente</Button>
        </div>

        {clients.length === 0 ? (
          <Card>
            <EmptyState icon={<Users size={32} />} title="Nenhum cliente" description="Cadastre seus clientes para vincular a recebíveis e cobranças." action={<Button onClick={() => setShowModal(true)}>Cadastrar</Button>} />
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map((client) => {
              const clientReceivables = receivables.filter((r) => r.clientId === client.id);
              const totalFaturado = clientReceivables.reduce((s, r) => s + r.amount, 0);
              const emAberto = clientReceivables.filter((r) => r.status === "open" || r.status === "overdue").reduce((s, r) => s + (r.amount - r.amountReceived), 0);
              return (
                <Card key={client.id} className="hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                        {client.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{client.name}</h3>
                        <p className="text-xs text-text-muted">{client.document || "Sem documento"}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteClient(client.id)} className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {client.email && <p className="text-xs text-text-muted mb-1">{client.email}</p>}
                  <div className="pt-3 border-t border-border grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[10px] text-text-muted uppercase">Total faturado</p>
                      <p className="text-sm font-semibold">{formatCurrency(totalFaturado)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-text-muted uppercase">Em aberto</p>
                      <p className="text-sm font-semibold text-warning">{formatCurrency(emAberto)}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Cliente">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nome / Razão Social" placeholder="Nome do cliente" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="CPF / CNPJ" placeholder="00.000.000/0000-00" value={form.document} onChange={(e) => setForm({ ...form, document: e.target.value })} />
          <Input label="Email" type="email" placeholder="email@exemplo.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Telefone" placeholder="(00) 00000-0000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
