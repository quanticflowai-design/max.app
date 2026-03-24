"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getAccounts, addAccount, deleteAccount } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import { Plus, Wallet, Trash2, MoreVertical } from "lucide-react";
import { useState } from "react";
import { AccountType } from "@/types";

export default function AccountsPage() {
  const accounts = useStore(getAccounts);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "checking" as AccountType,
    balance: "",
    institution: "",
    color: "#4F6EF7",
    icon: "🏦",
  });

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    const bal = parseFloat(form.balance) || 0;
    addAccount({
      name: form.name,
      type: form.type,
      balance: bal,
      initialBalance: bal,
      color: form.color,
      icon: form.icon,
      institution: form.institution,
      archived: false,
    });
    setShowModal(false);
    setForm({ name: "", type: "checking", balance: "", institution: "", color: "#4F6EF7", icon: "🏦" });
  }

  return (
    <AppShell>
      <Header title="Contas" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Total */}
        <Card className="bg-primary text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Saldo total</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(totalBalance)}</p>
              <p className="text-sm text-white/50 mt-1">{accounts.length} conta{accounts.length !== 1 ? "s" : ""} ativa{accounts.length !== 1 ? "s" : ""}</p>
            </div>
            <Wallet size={40} className="text-white/20" />
          </div>
        </Card>

        {/* Add button */}
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Suas contas</h2>
          <Button onClick={() => setShowModal(true)} size="sm">
            <Plus size={16} /> Adicionar
          </Button>
        </div>

        {/* Accounts grid */}
        {accounts.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Wallet size={32} />}
              title="Nenhuma conta cadastrada"
              description="Adicione suas contas bancárias, carteiras e investimentos para começar."
              action={<Button onClick={() => setShowModal(true)}>Adicionar conta</Button>}
            />
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((acc) => (
              <Card key={acc.id} className="hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                      style={{ background: `${acc.color}15` }}
                    >
                      {acc.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{acc.name}</h3>
                      <p className="text-xs text-text-muted">{ACCOUNT_TYPE_LABELS[acc.type] || acc.type}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteAccount(acc.id)}
                    className="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="pt-3 border-t border-border">
                  <p className="text-xs text-text-muted">Saldo atual</p>
                  <p className={cn("text-xl font-bold", acc.balance >= 0 ? "text-text-primary" : "text-danger")}>
                    {formatCurrency(acc.balance)}
                  </p>
                </div>
                {acc.institution && (
                  <p className="text-xs text-text-muted mt-2">{acc.institution}</p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nova Conta">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nome da conta" placeholder="Ex: Nubank, Carteira..." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select
            label="Tipo de conta"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as AccountType })}
            options={Object.entries(ACCOUNT_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          />
          <Input label="Saldo atual (R$)" type="number" step="0.01" placeholder="0,00" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
          <Input label="Instituição (opcional)" placeholder="Ex: Banco do Brasil" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
