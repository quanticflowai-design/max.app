"use client";

import { useEffect } from "react";
import { useStore } from "@/hooks/useStore";
import { getUser } from "@/lib/store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const user = useStore(getUser);
  const theme = user?.preferences?.theme || "light";

  useEffect(() => {
    const root = document.documentElement;

    if (theme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.toggle("dark", prefersDark);

      const handler = (e: MediaQueryListEvent) => {
        root.classList.toggle("dark", e.matches);
      };
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    } else {
      root.classList.toggle("dark", theme === "dark");
    }
  }, [theme]);

  return <>{children}</>;
}
