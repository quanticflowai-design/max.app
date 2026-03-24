"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getCreditCards, addCreditCard, deleteCreditCard } from "@/lib/store";
import { formatCurrency, percentOf, cn } from "@/lib/utils";
import { Plus, CreditCard as CreditCardIcon, Trash2 } from "lucide-react";
import { useState } from "react";

export default function CardsPage() {
  const cards = useStore(getCreditCards);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", limit: "", closingDay: "5", dueDay: "15", brand: "Visa", color: "#7C3AED" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.limit) return;
    addCreditCard({
      name: form.name,
      limit: parseFloat(form.limit),
      closingDay: parseInt(form.closingDay),
      dueDay: parseInt(form.dueDay),
      color: form.color,
      brand: form.brand,
      currentBill: 0,
    });
    setShowModal(false);
    setForm({ name: "", limit: "", closingDay: "5", dueDay: "15", brand: "Visa", color: "#7C3AED" });
  }

  return (
    <AppShell>
      <Header title="Cartões de Crédito" />
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Seus cartões</h2>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Adicionar</Button>
        </div>

        {cards.length === 0 ? (
          <Card>
            <EmptyState
              icon={<CreditCardIcon size={32} />}
              title="Nenhum cartão cadastrado"
              description="Adicione seus cartões de crédito para acompanhar faturas e limites."
              action={<Button onClick={() => setShowModal(true)}>Adicionar cartão</Button>}
            />
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => {
              const usedPct = percentOf(card.currentBill, card.limit);
              const available = card.limit - card.currentBill;
              return (
                <div key={card.id}>
                  {/* Card visual */}
                  <div
                    className="rounded-2xl p-5 text-white relative overflow-hidden h-44"
                    style={{ background: `linear-gradient(135deg, ${card.color}, ${card.color}CC)` }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-white/70">{card.brand}</p>
                        <p className="font-semibold mt-0.5">{card.name}</p>
                      </div>
                      <button onClick={() => deleteCreditCard(card.id)} className="p-1 rounded hover:bg-white/20">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-xs text-white/70">Fatura atual</p>
                      <p className="text-2xl font-bold">{formatCurrency(card.currentBill)}</p>
                      <div className="flex justify-between text-xs text-white/70 mt-2">
                        <span>Fecha dia {card.closingDay}</span>
                        <span>Vence dia {card.dueDay}</span>
                      </div>
                    </div>
                  </div>
                  {/* Limit info */}
                  <Card className="mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-text-secondary">Limite disponível</span>
                      <span className="font-medium">{formatCurrency(available)}</span>
                    </div>
                    <div className="h-2 bg-bg rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full", usedPct > 80 ? "bg-danger" : "bg-accent")}
                        style={{ width: `${Math.min(usedPct, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-text-muted mt-1">
                      {formatCurrency(card.currentBill)} de {formatCurrency(card.limit)} usado
                    </p>
                  </Card>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Cartão">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nome do cartão" placeholder="Ex: Nubank, Inter..." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Limite (R$)" type="number" step="0.01" placeholder="0,00" value={form.limit} onChange={(e) => setForm({ ...form, limit: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Dia fechamento" type="number" min="1" max="31" value={form.closingDay} onChange={(e) => setForm({ ...form, closingDay: e.target.value })} />
            <Input label="Dia vencimento" type="number" min="1" max="31" value={form.dueDay} onChange={(e) => setForm({ ...form, dueDay: e.target.value })} />
          </div>
          <Input label="Bandeira" placeholder="Visa, Mastercard..." value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
