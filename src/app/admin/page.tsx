import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Analytics — UtilityHub",
  description: "Usage analytics and user insights for UtilityHub administrators.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
