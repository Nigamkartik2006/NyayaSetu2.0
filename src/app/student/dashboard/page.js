import { requireRole } from "@/lib/auth-guard";

export default async function StudentDashboard() {
  const user = await requireRole("STUDENT");

  return (
    <div>
      <h1>Student Dashboard</h1>
      <p>Welcome, {user.name}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}