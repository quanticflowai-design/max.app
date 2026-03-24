"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { useStore } from "@/hooks/useStore";
import { getReceivables, getPayables } from "@/lib/store";
import { formatCurrency, cn } from "@/lib/utils";
import { MONTHS_PT } from "@/lib/constants";

export default function DREPage() {
  const receivables = useStore(getReceivables);
  const payables = useStore(getPayables);

  const now = new Date();
  const monthName = MONTHS_PT[now.getMonth()];

  // Simplified DRE based on receivables/payables
  const monthReceivables = receivables.filter((r) => {
    const d = new Date(r.dueDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthPayables = payables.filter((p) => {
    const d = new Date(p.dueDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const receitaBruta = monthReceivables.reduce((s, r) => s + r.amount, 0);
  const deducoes = receitaBruta * 0.0365; // Simples Nacional approx
  const receitaLiquida = receitaBruta - deducoes;

  const custoServicos = monthPayables.filter((p) => p.description?.toLowerCase().includes("servidor") || p.description?.toLowerCase().includes("cloud")).reduce((s, p) => s + p.amount, 0);
  const lucroBruto = receitaLiquida - custoServicos;

  const despesasAdmin = monthPayables.filter((p) => !p.description?.toLowerCase().includes("servidor") && !p.description?.toLowerCase().includes("cloud")).reduce((s, p) => s + p.amount, 0);
  const despesasComerciais = 0;
  const despesasFinanceiras = 0;
  const totalDespesasOp = despesasAdmin + despesasComerciais + despesasFinanceiras;

  const resultadoOperacional = lucroBruto - totalDespesasOp;
  const ir = resultadoOperacional > 0 ? resultadoOperacional * 0.15 : 0;
  const lucroLiquido = resultadoOperacional - ir;

  const dreLines = [
    { label: "(+) Receita Bruta", value: receitaBruta, bold: false, indent: 0 },
    { label: "(-) Deduções (impostos ~3.65%)", value: -deducoes, bold: false, indent: 1 },
    { label: "(=) Receita Líquida", value: receitaLiquida, bold: true, indent: 0 },
    { label: "(-) Custo dos Serviços (CSV)", value: -custoServicos, bold: false, indent: 1 },
    { label: "(=) Lucro Bruto", value: lucroBruto, bold: true, indent: 0 },
    { label: "(-) Despesas Administrativas", value: -despesasAdmin, bold: false, indent: 1 },
    { label: "(-) Despesas Comerciais", value: -despesasComerciais, bold: false, indent: 1 },
    { label: "(-) Despesas Financeiras", value: -despesasFinanceiras, bold: false, indent: 1 },
    { label: "(=) Resultado Operacional (EBIT)", value: resultadoOperacional, bold: true, indent: 0 },
    { label: "(-) IR e CSLL (~15%)", value: -ir, bold: false, indent: 1 },
    { label: "(=) Lucro Líquido", value: lucroLiquido, bold: true, indent: 0, highlight: true },
  ];

  const margin = receitaBruta > 0 ? (lucroLiquido / receitaBruta) * 100 : 0;

  return (
    <AppShell>
      <Header title="DRE - Demonstração do Resultado" />
      <div className="p-4 md:p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <p className="text-xs text-text-secondary">Receita Bruta</p>
            <p className="text-xl font-bold mt-1">{formatCurrency(receitaBruta)}</p>
          </Card>
          <Card>
            <p className="text-xs text-text-secondary">Lucro Líquido</p>
            <p className={cn("text-xl font-bold mt-1", lucroLiquido >= 0 ? "text-success" : "text-danger")}>{formatCurrency(lucroLiquido)}</p>
          </Card>
          <Card>
            <p className="text-xs text-text-secondary">Margem Líquida</p>
            <p className={cn("text-xl font-bold mt-1", margin >= 0 ? "text-success" : "text-danger")}>{margin.toFixed(1)}%</p>
          </Card>
        </div>

        {/* DRE Table */}
        <Card padding={false}>
          <div className="px-5 py-4 border-b border-border">
            <h3 className="text-base font-semibold">DRE - {monthName} {now.getFullYear()}</h3>
            <p className="text-xs text-text-muted mt-0.5">Demonstração simplificada baseada em contas a pagar/receber</p>
          </div>
          <div className="divide-y divide-border-light">
            {dreLines.map((line, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center justify-between px-5 py-3",
                  line.highlight && "bg-accent/5",
                  line.bold && "border-t border-border"
                )}
              >
                <span
                  className={cn(
                    "text-sm",
                    line.bold ? "font-semibold text-text-primary" : "text-text-secondary",
                    line.highlight && "text-base font-bold"
                  )}
                  style={{ paddingLeft: `${line.indent * 20}px` }}
                >
                  {line.label}
                </span>
                <span
                  className={cn(
                    "text-sm font-mono",
                    line.bold ? "font-semibold" : "font-normal",
                    line.highlight && "text-base font-bold",
                    line.value >= 0 ? "text-text-primary" : "text-danger",
                    line.highlight && line.value >= 0 && "text-success"
                  )}
                >
                  {formatCurrency(Math.abs(line.value))}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
