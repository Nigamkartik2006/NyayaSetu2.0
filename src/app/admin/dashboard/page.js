
import { Suspense } from "react";
import { requireRole } from "@/lib/auth-guard";

async function AdminDashboardContent() {
  const user = await requireRole("ADMIN");

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {user.name}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
