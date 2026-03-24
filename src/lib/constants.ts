import { Category, NavItem } from "@/types";

export const DEFAULT_EXPENSE_CATEGORIES: Omit<Category, "id" | "userId">[] = [
  { name: "Moradia", type: "expense", icon: "🏠", color: "#6366F1", subcategories: [] },
  { name: "Alimentação", type: "expense", icon: "🍽️", color: "#F97316", subcategories: [] },
  { name: "Transporte", type: "expense", icon: "🚗", color: "#3B82F6", subcategories: [] },
  { name: "Saúde", type: "expense", icon: "💊", color: "#EF4444", subcategories: [] },
  { name: "Educação", type: "expense", icon: "📚", color: "#8B5CF6", subcategories: [] },
  { name: "Lazer", type: "expense", icon: "🎬", color: "#EC4899", subcategories: [] },
  { name: "Vestuário", type: "expense", icon: "👕", color: "#14B8A6", subcategories: [] },
  { name: "Cuidados Pessoais", type: "expense", icon: "✨", color: "#F472B6", subcategories: [] },
  { name: "Financeiro", type: "expense", icon: "🏦", color: "#64748B", subcategories: [] },
  { name: "Impostos", type: "expense", icon: "📋", color: "#78716C", subcategories: [] },
  { name: "Outros", type: "expense", icon: "📦", color: "#94A3B8", subcategories: [] },
];

export const DEFAULT_INCOME_CATEGORIES: Omit<Category, "id" | "userId">[] = [
  { name: "Salário", type: "income", icon: "💰", color: "#22C55E", subcategories: [] },
  { name: "Freelance", type: "income", icon: "💻", color: "#10B981", subcategories: [] },
  { name: "Investimentos", type: "income", icon: "📈", color: "#06B6D4", subcategories: [] },
  { name: "Outros", type: "income", icon: "💵", color: "#84CC16", subcategories: [] },
];

export const NAV_ITEMS_PF: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
  { label: "Transações", href: "/transactions", icon: "arrow-left-right" },
  { label: "Contas", href: "/accounts", icon: "wallet" },
  { label: "Cartões", href: "/cards", icon: "credit-card" },
  { label: "Orçamentos", href: "/budgets", icon: "target" },
  { label: "Metas", href: "/goals", icon: "trophy" },
  { label: "Investimentos", href: "/investments", icon: "trending-up" },
  { label: "Relatórios", href: "/reports", icon: "bar-chart-3" },
];

export const NAV_ITEMS_PJ: NavItem[] = [
  { label: "Dashboard PJ", href: "/pj/dashboard", icon: "building-2", pjOnly: true },
  { label: "Contas a Receber", href: "/pj/receivables", icon: "download", pjOnly: true },
  { label: "Contas a Pagar", href: "/pj/payables", icon: "upload", pjOnly: true },
  { label: "Fluxo de Caixa", href: "/pj/cashflow", icon: "activity", pjOnly: true },
  { label: "DRE", href: "/pj/dre", icon: "file-text", pjOnly: true },
  { label: "Clientes", href: "/pj/clients", icon: "users", pjOnly: true },
  { label: "Fornecedores", href: "/pj/suppliers", icon: "truck", pjOnly: true },
  { label: "Centros de Custo", href: "/pj/cost-centers", icon: "layers", pjOnly: true },
  { label: "Relatórios PJ", href: "/pj/reports", icon: "pie-chart", pjOnly: true },
];

export const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  checking: "Conta Corrente",
  savings: "Poupança",
  wallet: "Carteira",
  investment: "Investimento",
  other: "Outro",
};

export const MONTHS_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
