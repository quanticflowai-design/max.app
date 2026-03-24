"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PoweredByQuantic } from "@/components/ui/Logo";
import { useStore } from "@/hooks/useStore";
import { getUser, updateUser } from "@/lib/store";
import { User, Shield, Palette, Bell, CreditCard, LogOut, Trash2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserPlan } from "@/types";

export default function SettingsPage() {
  const user = useStore(getUser);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  function handleSave() {
    updateUser({ name, email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLogout() {
    router.push("/login");
  }

  return (
    <AppShell>
      <Header title="Configurações" />
      <div className="p-4 md:p-6 space-y-6 max-w-2xl">
        {/* Profile */}
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <User size={20} className="text-accent" />
            <h3 className="text-base font-semibold">Perfil</h3>
          </div>
          <div className="space-y-4">
            <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="flex items-center gap-3">
              <Button onClick={handleSave}>Salvar</Button>
              {saved && <span className="text-sm text-success font-medium">Salvo!</span>}
            </div>
          </div>
        </Card>

        {/* Plan */}
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <CreditCard size={20} className="text-accent" />
            <h3 className="text-base font-semibold">Plano</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(["free", "pf", "pj"] as UserPlan[]).map((plan) => (
              <button
                key={plan}
                onClick={() => updateUser({ plan })}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-center",
                  user.plan === plan ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                )}
              >
                <p className="font-semibold text-sm">{plan === "free" ? "Free" : plan === "pf" ? "Pessoal" : "Empresarial"}</p>
                <p className="text-xs text-text-muted mt-1">
                  {plan === "free" ? "R$ 0" : plan === "pf" ? "R$ 19,90/mês" : "R$ 69,90/mês"}
                </p>
                {user.plan === plan && (
                  <span className="inline-block mt-2 text-[10px] font-medium text-accent bg-accent/10 px-2 py-0.5 rounded-full">Atual</span>
                )}
              </button>
            ))}
          </div>
          <p className="text-xs text-text-muted mt-3">
            {user.plan === "pj" ? "Você tem acesso a todas as funcionalidades PF + PJ." : user.plan === "pf" ? "Upgrade para PJ para acessar gestão empresarial." : "Plano gratuito com funcionalidades limitadas."}
          </p>
        </Card>

        {/* Theme */}
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <Palette size={20} className="text-accent" />
            <h3 className="text-base font-semibold">Aparência</h3>
          </div>
          <div className="flex gap-3">
            {(["light", "dark", "system"] as const).map((theme) => (
              <button
                key={theme}
                onClick={() => updateUser({ preferences: { ...user.preferences, theme } })}
                className={cn(
                  "px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all",
                  user.preferences.theme === theme ? "border-accent bg-accent/5 text-accent" : "border-border text-text-secondary"
                )}
              >
                {theme === "light" ? "Claro" : theme === "dark" ? "Escuro" : "Sistema"}
              </button>
            ))}
          </div>
        </Card>

        {/* Security */}
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <Shield size={20} className="text-accent" />
            <h3 className="text-base font-semibold">Segurança</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Autenticação de dois fatores</p>
                <p className="text-xs text-text-muted">Adicione uma camada extra de segurança</p>
              </div>
              <Button variant="secondary" size="sm">Ativar</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Alterar senha</p>
                <p className="text-xs text-text-muted">Recomendado a cada 3 meses</p>
              </div>
              <Button variant="secondary" size="sm">Alterar</Button>
            </div>
          </div>
        </Card>

        {/* Danger zone */}
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <Trash2 size={20} className="text-danger" />
            <h3 className="text-base font-semibold text-danger">Zona de perigo</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Limpar todos os dados</p>
              <p className="text-xs text-text-muted">Remove todas as transações, contas e dados salvos</p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                if (confirm("Tem certeza? Esta ação não pode ser desfeita.")) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
            >
              Limpar dados
            </Button>
          </div>
        </Card>

        {/* Logout */}
        <Card>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 py-3 text-danger font-medium hover:bg-danger/5 rounded-xl transition-all"
          >
            <LogOut size={20} />
            Sair da conta
          </button>
        </Card>

        {/* Powered by — já incluído no AppShell */}
      </div>
    </AppShell>
  );
}
