
import { Suspense } from "react";
import { requireRole } from "@/lib/auth-guard";
import OfficialDashboardClient from "../components/OfficialDashboardClient";

async function OfficialDashboardContent() {
  const user = await requireRole("OFFICIAL");

  return <OfficialDashboardClient user={user} />;
}

export default function OfficialDashboard() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <OfficialDashboardContent />
    </Suspense>
  );
}
