"use client";

import { Bell, Search } from "lucide-react";
import { getUser } from "@/lib/store";
import { useStore } from "@/hooks/useStore";
import { getInitials } from "@/lib/utils";

export function Header({ title }: { title: string }) {
  const user = useStore(getUser);

  return (
    <header className="hidden md:flex items-center justify-between h-16 px-6 bg-bg-card border-b border-border">
      <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Buscar..."
            className="pl-10 pr-4 py-2 bg-bg border border-border rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
          />
        </div>
        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl hover:bg-bg transition-colors">
          <Bell size={20} className="text-text-secondary" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
        </button>
        {/* Profile */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-border">
          <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-white text-sm font-semibold">
            {getInitials(user.name)}
          </div>
          <div className="hidden lg:block">
            <div className="text-sm font-medium text-text-primary">{user.name}</div>
            <div className="text-xs text-text-muted">Plano {user.plan.toUpperCase()}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
