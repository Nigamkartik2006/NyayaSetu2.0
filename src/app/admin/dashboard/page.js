import { requireRole } from "@/lib/auth-guard";

export default async function AdminDashboard() {
  const user = await requireRole("ADMIN");

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {user.name}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}