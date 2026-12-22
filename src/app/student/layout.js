
import { Suspense } from "react";
import { requireRole } from "@/lib/auth-guard";
import DashboardHeader from "./components/DashboardHeader";
import Sidebar from "./components/Sidebar";

async function StudentProtectedContent({ children }) {
  const user = await requireRole("STUDENT");

  return (
    <div className="min-w-0 flex-1">
      <DashboardHeader user={user} />

      <main className="p-6">
        {children}
      </main>
    </div>
  );
}

export default function StudentLayout({ children }) {
  return (
    <div className="min-h-screen md:flex">
      <Sidebar />

      <Suspense fallback={<p>Loading...</p>}>
        <StudentProtectedContent>
          {children}
        </StudentProtectedContent>
      </Suspense>
    </div>
  );
}
