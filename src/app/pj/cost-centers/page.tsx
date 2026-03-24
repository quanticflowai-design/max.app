"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card, EmptyState } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/hooks/useStore";
import { getCostCenters, addCostCenter, deleteCostCenter } from "@/lib/store";
import { Plus, Layers, Trash2 } from "lucide-react";
import { useState } from "react";

export default function CostCentersPage() {
  const costCenters = useStore(getCostCenters);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    addCostCenter({ name: form.name, description: form.description, active: true });
    setShowModal(false);
    setForm({ name: "", description: "" });
  }

  return (
    <AppShell>
      <Header title="Centros de Custo" />
      <div className="p-4 md:p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-text-secondary">{costCenters.length} centro{costCenters.length !== 1 ? "s" : ""} de custo</p>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} /> Novo</Button>
        </div>

        {costCenters.length === 0 ? (
          <Card><EmptyState icon={<Layers size={32} />} title="Nenhum centro de custo" description="Crie centros de custo para organizar receitas e despesas por departamento ou projeto." action={<Button onClick={() => setShowModal(true)}>Criar</Button>} /></Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {costCenters.map((cc) => (
              <Card key={cc.id} className="hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                      <Layers size={18} className="text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{cc.name}</h3>
                      {cc.description && <p className="text-xs text-text-muted">{cc.description}</p>}
                    </div>
                  </div>
                  <button onClick={() => deleteCostCenter(cc.id)} className="p-1 rounded hover:bg-danger/10 text-text-muted hover:text-danger"><Trash2 size={14} /></button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Novo Centro de Custo" size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nome" placeholder="Ex: Marketing, Operações..." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Descrição (opcional)" placeholder="Descrição do centro" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Salvar</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
