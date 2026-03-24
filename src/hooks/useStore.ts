"use client";

import { useState, useEffect, useRef } from "react";
import { subscribe } from "@/lib/store";

export function useStore<T>(getSnapshot: () => T): T {
  const [state, setState] = useState<T>(() => {
    try {
      return getSnapshot();
    } catch {
      return undefined as T;
    }
  });

  const getSnapshotRef = useRef(getSnapshot);
  getSnapshotRef.current = getSnapshot;

  useEffect(() => {
    // Initial sync after hydration
    try {
      setState(getSnapshotRef.current());
    } catch {
      // ignore
    }

    const unsubscribe = subscribe(() => {
      try {
        setState(getSnapshotRef.current());
      } catch {
        // ignore
      }
    });

    return unsubscribe;
  }, []);

  return state;
}
