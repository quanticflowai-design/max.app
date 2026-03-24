"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ArrowLeftRight, Wallet, CreditCard, Target,
  Trophy, TrendingUp, BarChart3, Building2, Download, Upload,
  Activity, FileText, Users, Truck, Layers, PieChart,
  Settings, ChevronLeft, ChevronRight, LogOut,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { NAV_ITEMS_PF, NAV_ITEMS_PJ } from "@/lib/constants";
import { getUser, getViewMode, setViewMode } from "@/lib/store";
import { useStore } from "@/hooks/useStore";
import { useState } from "react";
import { ViewMode } from "@/types";

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  "layout-dashboard": LayoutDashboard,
  "arrow-left-right": ArrowLeftRight,
  "wallet": Wallet,
  "credit-card": CreditCard,
  "target": Target,
  "trophy": Trophy,
  "trending-up": TrendingUp,
  "bar-chart-3": BarChart3,
  "building-2": Building2,
  "download": Download,
  "upload": Upload,
  "activity": Activity,
  "file-text": FileText,
  "users": Users,
  "truck": Truck,
  "layers": Layers,
  "pie-chart": PieChart,
  "settings": Settings,
};

export function Sidebar() {
  const pathname = usePathname();
  const user = useStore(getUser);
  const viewMode = useStore(getViewMode);
  const [collapsed, setCollapsed] = useState(false);
  const isPJ = user.plan === "pj";

  const items = viewMode === "pj" && isPJ
    ? [...NAV_ITEMS_PF, ...NAV_ITEMS_PJ]
    : NAV_ITEMS_PF;

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col bg-primary text-white transition-all duration-300 h-screen sticky top-0",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center h-16 px-4", collapsed && "justify-center")}>
        {collapsed ? (
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center font-bold text-sm">M</div>
        ) : (
          <Logo white />
        )}
      </div>

      {/* View Mode Toggle (PJ only) */}
      {isPJ && !collapsed && (
        <div className="mx-3 mb-2">
          <div className="flex bg-primary-light rounded-lg p-1">
            {(["pf", "pj"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "flex-1 text-xs font-medium py-1.5 rounded-md transition-all",
                  viewMode === mode ? "bg-accent text-white" : "text-white/60 hover:text-white"
                )}
              >
                {mode === "pf" ? "Pessoal" : "Empresarial"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {(viewMode === "pj" && isPJ ? NAV_ITEMS_PJ : NAV_ITEMS_PF).map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm transition-all",
                isActive
                  ? "bg-accent text-white font-medium"
                  : "text-white/70 hover:text-white hover:bg-white/10",
                collapsed && "justify-center px-0"
              )}
              title={collapsed ? item.label : undefined}
            >
              {Icon && <Icon size={20} />}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-2">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all",
            collapsed && "justify-center px-0"
          )}
        >
          <Settings size={20} />
          {!collapsed && <span>Configurações</span>}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/10 w-full transition-all",
            collapsed && "justify-center px-0"
          )}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!collapsed && <span>Recolher</span>}
        </button>
      </div>
    </aside>
  );
}
