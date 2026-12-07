"use client";

import { useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function useTrackTool() {
  const { user, openAuthModal } = useAuth();

  const trackTool = useCallback(
    async (
      toolId: string,
      category: string,
      metadata: Record<string, unknown> = {}
    ) => {
      if (!user) return;
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const now = new Date().toISOString();

      try {
        const raw = localStorage.getItem("utilityhub_local_usage_v1");
        const localCounts: Record<string, number> = raw ? JSON.parse(raw) : {};
        localCounts[toolId] = (localCounts[toolId] ?? 0) + 1;
        localStorage.setItem(
          "utilityhub_local_usage_v1",
          JSON.stringify(localCounts)
        );
        window.dispatchEvent(new Event("utilityhub:usage-updated"));
      } catch {
        // ignore storage errors
      }

      try {
        await Promise.allSettled([
          supabase.from("tool_usage_logs").insert({
            user_id: user.id,
            user_email: user.email ?? "",
            tool_id: toolId,
            category,
            metadata,
          }),
          supabase
            .from("profiles")
            .update({ last_seen_at: now })
            .eq("id", user.id),
        ]);
      } catch (err) {
        // Usage analytics must never interrupt client-side tool execution
        console.warn("Tool usage tracking failed:", err);
      }
    },
    [user]
  );

  /**
   * Gates execution behind authentication. If not signed in, opens the login
   * modal and runs + tracks the action automatically once signed in.
   */
  const executeWithAuth = useCallback(
    async <T,>(
      toolId: string,
      category: string,
      action: () => Promise<T> | T,
      metadata: Record<string, unknown> = {},
      promptMessage = "Sign in with your email to run, generate, or download from this tool."
    ): Promise<T | undefined> => {
      if (!user) {
        openAuthModal(promptMessage, async () => {
          await action();
          await trackTool(toolId, category, metadata);
        });
        return undefined;
      }

      const result = await action();
      await trackTool(toolId, category, metadata);
      return result;
    },
    [user, openAuthModal, trackTool]
  );

  return {
    user,
    isAuthenticated: Boolean(user),
    trackTool,
    executeWithAuth,
  };
}
