"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { MobileTopBar, MobileBottomTabs } from "./MobileNav";
import { PoweredByQuantic } from "@/components/ui/Logo";
import { seedDemoData } from "@/lib/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    seedDemoData();
    setMounted(true);
  }, []);

  return (
    <div className="flex min-h-screen bg-bg">
      {mounted && <Sidebar />}
      {mounted && <MobileTopBar />}
      <main className="flex-1 min-w-0 pt-14 pb-20 md:pt-0 md:pb-0">
        {children}
        <PoweredByQuantic />
      </main>
      {mounted && <MobileBottomTabs />}
    </div>
  );
}
