export type UserRole = "user" | "admin";

export interface ProfileRow {
  id: string;
  email: string;
  created_at: string;
  last_seen_at: string;
  role: UserRole;
}

export interface ToolUsageLogRow {
  id: string;
  user_id: string;
  user_email: string;
  tool_id: string;
  category: string;
  created_at: string;
  metadata: Record<string, unknown>;
}
