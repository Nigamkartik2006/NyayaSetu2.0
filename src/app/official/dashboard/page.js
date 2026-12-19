import { requireRole } from "@/lib/auth-guard";

export default async function OfficialDashboard() {
  const user = await requireRole("OFFICIAL");

  return (
    <div>
      <h1>Official Dashboard</h1>
      <p>Welcome, {user.name}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}