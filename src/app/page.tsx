"use client";

import { LogoFull, PoweredByQuantic } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import {
  ArrowRight, Wallet, BarChart3, Target, Building2, Shield, Smartphone,
  CheckCircle2, Zap,
} from "lucide-react";

const features = [
  { icon: Wallet, title: "Controle completo", description: "Gerencie todas as suas contas, cartões e carteiras em um só lugar." },
  { icon: BarChart3, title: "Relatórios visuais", description: "Gráficos intuitivos para entender exatamente para onde vai o seu dinheiro." },
  { icon: Target, title: "Orçamentos e metas", description: "Defina limites por categoria e acompanhe suas metas financeiras." },
  { icon: Building2, title: "Gestão empresarial", description: "Contas a pagar/receber, DRE, fluxo de caixa e muito mais para PJ." },
  { icon: Shield, title: "Seguro e privado", description: "Criptografia de ponta, 2FA e conformidade total com LGPD." },
  { icon: Smartphone, title: "Use em qualquer lugar", description: "WebApp responsivo que funciona perfeitamente no celular e no PC." },
];

const plans = [
  {
    name: "Free",
    price: "R$ 0",
    period: "para sempre",
    features: ["Até 2 contas", "5 categorias", "Dashboard básico", "Relatórios simples"],
    accent: false,
  },
  {
    name: "Pessoal",
    price: "R$ 19,90",
    period: "/mês",
    features: ["Contas ilimitadas", "Categorias ilimitadas", "Orçamentos e metas", "Cartões de crédito", "Investimentos", "Relatórios completos"],
    accent: true,
  },
  {
    name: "Empresarial",
    price: "R$ 69,90",
    period: "/mês",
    features: ["Tudo do Pessoal +", "Contas a pagar/receber", "DRE e Fluxo de caixa", "Clientes e fornecedores", "Centros de custo", "Multi-usuários", "Suporte prioritário"],
    accent: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-card">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <LogoFull height={36} />
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
              Entrar
            </Link>
            <Link href="/register">
              <Button size="sm">Começar grátis</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <Zap size={14} /> Plataforma de gestão financeira completa
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text-primary leading-tight mb-6">
            Suas finanças no{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-[#8B5CF6]">
              máximo controle
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-8">
            Gerencie finanças pessoais e empresariais em uma única plataforma.
            Simples, visual e poderosa.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg">
                Começar grátis <ArrowRight size={18} />
              </Button>
            </Link>
            <a href="#features">
              <Button variant="secondary" size="lg">
                Ver funcionalidades
              </Button>
            </a>
          </div>
          <p className="text-xs text-text-muted mt-4">Sem cartão de crédito. Cancele quando quiser.</p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-bg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold text-accent">100%</p>
            <p className="text-sm text-text-secondary mt-1">Gratuito para começar</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-accent">PF + PJ</p>
            <p className="text-sm text-text-secondary mt-1">Pessoal e empresarial</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-accent">PWA</p>
            <p className="text-sm text-text-secondary mt-1">PC, Tablet e Mobile</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-text-primary mb-3">Tudo que você precisa</h2>
            <p className="text-text-secondary max-w-lg mx-auto">Uma plataforma completa para pessoa física e jurídica, com ferramentas profissionais e interface simples.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="p-6 rounded-2xl border border-border bg-bg-card hover:border-accent/30 hover:shadow-lg transition-all group">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                    <Icon size={24} className="text-accent" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-text-primary">{f.title}</h3>
                  <p className="text-sm text-text-secondary">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 bg-bg">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-text-primary mb-3">Planos simples e transparentes</h2>
            <p className="text-text-secondary">Comece grátis e faça upgrade quando precisar.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl border-2 bg-bg-card ${
                  plan.accent
                    ? "border-accent shadow-xl scale-[1.02]"
                    : "border-border"
                }`}
              >
                {plan.accent && (
                  <div className="text-xs font-medium text-accent bg-accent/10 px-3 py-1 rounded-full inline-block mb-3">
                    Mais popular
                  </div>
                )}
                <h3 className="text-xl font-bold text-text-primary">{plan.name}</h3>
                <div className="mt-2 mb-5">
                  <span className="text-3xl font-extrabold text-text-primary">{plan.price}</span>
                  <span className="text-sm text-text-muted">{plan.period}</span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-text-primary">
                      <CheckCircle2 size={16} className="text-success flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register">
                  <Button
                    variant={plan.accent ? "primary" : "secondary"}
                    className="w-full"
                  >
                    {plan.accent ? "Começar agora" : "Escolher plano"}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-text-primary mb-4">Pronto para assumir o controle?</h2>
          <p className="text-text-secondary mb-8 max-w-xl mx-auto">
            Comece a organizar suas finanças agora mesmo. É grátis, rápido e sem complicação.
          </p>
          <Link href="/register">
            <Button size="lg">
              Criar conta grátis <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4">
            <LogoFull height={28} />
            <p className="text-xs text-text-muted">
              &copy; 2026 MAX.APP. Todos os direitos reservados.
            </p>
          </div>
          <PoweredByQuantic />
        </div>
      </footer>
    </div>
  );
}
