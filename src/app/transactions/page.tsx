"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getTransactions, getAccounts, getCategories, addTransaction, deleteTransaction } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { Plus, Trash2, ArrowLeftRight, Filter } from "lucide-react";
import { useState } from "react";
import { TransactionType } from "@/types";

export default function TransactionsPage() {
  const transactions = useStore(getTransactions);
  const accounts = useStore(getAccounts);
  const categories = useStore(getCategories);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<"all" | TransactionType>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Form state
  const [form, setForm] = useState({
    type: "expense" as TransactionType,
    amount: "",
    date: new Date().toISOString().split("T")[0],
    accountId: "",
    categoryId: "",
    description: "",
    status: "completed" as const,
    recurrence: "none" as const,
  });

  const filtered = transactions
    .filter((t) => filterType === "all" || t.type === filterType)
    .filter((t) => !searchTerm || (t.description || "").toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.amount || !form.accountId || !form.categoryId) return;
    addTransaction({
      ...form,
      amount: parseFloat(form.amount),
      date: new Date(form.date).toISOString(),
    });
    setShowModal(false);
    setForm({ type: "expense", amount: "", date: new Date().toISOString().split("T")[0], accountId: "", categoryId: "", description: "", status: "completed", recurrence: "none" });
  }

  const incomeCategories = categories.filter((c) => c.type === "income");
  const expenseCategories = categories.filter((c) => c.type === "expense");
  const relevantCategories = form.type === "income" ? incomeCategories : expenseCategories;

  return (
    <AppShell>
      <Header title="Transações" />
      <div className="p-4 md:p-6 space-y-4">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="flex gap-2">
            <Input
              placeholder="Buscar transações..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex bg-bg rounded-xl p-1 border border-border">
              {(["all", "income", "expense", "transfer"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                    filterType === type ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {type === "all" ? "Todas" : type === "income" ? "Entradas" : type === "expense" ? "Saídas" : "Transf."}
                </button>
              ))}
            </div>
            <Button onClick={() => setShowModal(true)}>
              <Plus size={16} /> Nova
            </Button>
          </div>
        </div>

        {/* Transactions list */}
        <Card padding={false}>
          {filtered.length === 0 ? (
            <EmptyState
              icon={<ArrowLeftRight size={32} />}
              title="Nenhuma transação"
              description="Adicione sua primeira transação para começar a controlar suas finanças."
              action={<Button onClick={() => setShowModal(true)}>Adicionar transação</Button>}
            />
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((txn) => {
                const cat = categories.find((c) => c.id === txn.categoryId);
                const acc = accounts.find((a) => a.id === txn.accountId);
                return (
                  <div key={txn.id} className="flex items-center gap-3 px-5 py-3 hover:bg-bg/50 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center text-lg flex-shrink-0">
                      {cat?.icon || "💰"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{txn.description || cat?.name || "Sem descrição"}</div>
                      <div className="text-xs text-text-muted">
                        {cat?.name} · {acc?.name} · {new Date(txn.date).toLocaleDateString("pt-BR")}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("text-sm font-semibold", txn.type === "income" ? "text-success" : "text-danger")}>
                        {txn.type === "income" ? "+" : "-"}{formatCurrency(txn.amount)}
                      </span>
                      <button
                        onClick={() => deleteTransaction(txn.id)}
                        className="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-all opacity-0 group-hover:opacity-100"
                      >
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

      {/* Add Transaction Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nova Transação">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type selector */}
          <div className="flex bg-bg rounded-xl p-1 border border-border">
            {(["expense", "income", "transfer"] as TransactionType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setForm({ ...form, type, categoryId: "" })}
                className={cn(
                  "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
                  form.type === type
                    ? type === "income" ? "bg-success text-white" : type === "expense" ? "bg-danger text-white" : "bg-accent text-white"
                    : "text-text-secondary"
                )}
              >
                {type === "expense" ? "Saída" : type === "income" ? "Entrada" : "Transferência"}
              </button>
            ))}
          </div>

          <Input
            label="Valor (R$)"
            type="number"
            step="0.01"
            min="0"
            placeholder="0,00"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />

          <Input
            label="Data"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />

          <Select
            label="Conta"
            value={form.accountId}
            onChange={(e) => setForm({ ...form, accountId: e.target.value })}
            options={[
              { value: "", label: "Selecione a conta" },
              ...accounts.map((a) => ({ value: a.id, label: a.name })),
            ]}
          />

          {form.type !== "transfer" && (
            <Select
              label="Categoria"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              options={[
                { value: "", label: "Selecione a categoria" },
                ...relevantCategories.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })),
              ]}
            />
          )}

          <Input
            label="Descrição"
            placeholder="Ex: Supermercado, Salário..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              Salvar
            </Button>
          </div>
        </form>
      </Modal>

      {/* FAB for mobile */}
      <button
        onClick={() => setShowModal(true)}
        className="md:hidden fixed right-4 bottom-20 z-40 w-14 h-14 bg-accent text-white rounded-full shadow-lg flex items-center justify-center hover:bg-accent-hover transition-all active:scale-95"
      >
        <Plus size={24} />
      </button>
    </AppShell>
  );
}
