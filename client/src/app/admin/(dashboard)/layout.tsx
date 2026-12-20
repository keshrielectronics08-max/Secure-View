import type { ReactNode } from "react";
import { AdminGuard } from "@/components/admin/AdminShell";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return <AdminGuard>{children}</AdminGuard>;
}
