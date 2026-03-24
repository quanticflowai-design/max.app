"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, Wallet, Target, BarChart3, Building2, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getUser, getViewMode, setViewMode } from "@/lib/store";
import { useStore } from "@/hooks/useStore";
import { useState } from "react";
import { LogoFull } from "@/components/ui/Logo";
import { NAV_ITEMS_PF, NAV_ITEMS_PJ } from "@/lib/constants";
import { ViewMode } from "@/types";

const bottomTabs = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transações", href: "/transactions", icon: ArrowLeftRight },
  { label: "Contas", href: "/accounts", icon: Wallet },
  { label: "Orçamentos", href: "/budgets", icon: Target },
  { label: "Relatórios", href: "/reports", icon: BarChart3 },
];

const bottomTabsPJ = [
  { label: "Home PJ", href: "/pj/dashboard", icon: Building2 },
  { label: "Receber", href: "/pj/receivables", icon: LayoutDashboard },
  { label: "Pagar", href: "/pj/payables", icon: ArrowLeftRight },
  { label: "Fluxo", href: "/pj/cashflow", icon: Wallet },
  { label: "DRE", href: "/pj/dre", icon: BarChart3 },
];

export function MobileTopBar() {
  const user = useStore(getUser);
  const viewMode = useStore(getViewMode);
  const isPJ = user.plan === "pj";
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-bg-card border-b border-border h-14 flex items-center justify-between px-4">
        <LogoFull height={28} />
        <div className="flex items-center gap-2">
          {isPJ && (
            <div className="flex bg-bg rounded-lg p-0.5 text-xs">
              {(["pf", "pj"] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "px-2.5 py-1 rounded-md font-medium transition-all",
                    viewMode === mode ? "bg-accent text-white" : "text-text-secondary"
                  )}
                >
                  {mode === "pf" ? "PF" : "PJ"}
                </button>
              ))}
            </div>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-1.5 rounded-lg hover:bg-bg">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Full menu overlay */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-bg-card pt-14 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {(viewMode === "pj" && isPJ ? NAV_ITEMS_PJ : NAV_ITEMS_PF).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                  pathname === item.href
                    ? "bg-accent-light text-accent"
                    : "text-text-primary hover:bg-bg"
                )}
              >
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}

export function MobileBottomTabs() {
  const pathname = usePathname();
  const user = useStore(getUser);
  const viewMode = useStore(getViewMode);
  const isPJ = user.plan === "pj";
  const tabs = viewMode === "pj" && isPJ ? bottomTabsPJ : bottomTabs;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg-card border-t border-border">
      <div className="flex items-center justify-around h-16 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-0.5 py-1 px-2 min-w-0",
                isActive ? "text-accent" : "text-text-muted"
              )}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium truncate">{tab.label}</span>
            </Link>
          );
        })}
      </div>
      {/* Safe area bottom padding */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
