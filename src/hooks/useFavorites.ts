"use client";

import { useCallback, useEffect, useState } from "react";

const FAVORITES_KEY = "utilityhub_favorites_v1";
const FAVORITES_EVENT = "utilityhub:favorites-changed";

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  const loadFavorites = useCallback(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) {
        setFavorites(JSON.parse(raw));
      } else {
        setFavorites([]);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    loadFavorites();
    const onSync = () => loadFavorites();
    window.addEventListener(FAVORITES_EVENT, onSync);
    return () => window.removeEventListener(FAVORITES_EVENT, onSync);
  }, [loadFavorites]);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(FAVORITES_EVENT));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  return { favorites, toggleFavorite };
}
