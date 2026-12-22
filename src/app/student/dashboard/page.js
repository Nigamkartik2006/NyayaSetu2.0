
import Link from "next/link";

export default function StudentDashboard() {
  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section>
        <h1 className="text-3xl font-bold text-slate-900">
          Student Dashboard
        </h1>

        <p className="mt-2 text-slate-600">
          Welcome to NyaySetu. Your campus safety matters.
        </p>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-800">
          Quick Actions
        </h2>
        

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <Link
            href="/student/submit-complaint"
            className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md"
          >
            <h3 className="font-semibold text-slate-900">
              Submit Complaint
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Report an incident securely.
            </p>
          </Link>

          <Link
            href="/student/my-complaints"
            className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md"
          >
            <h3 className="font-semibold text-slate-900">
              My Complaints
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Track complaints submitted by you.
            </p>
          </Link>

          <Link
            href="/student/complaints"
            className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md"
          >
            <h3 className="font-semibold text-slate-900">
              Campus Complaints
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              View complaints reported across campus.
            </p>
          </Link>

        </div>
      </section>
      
{/* Complaint Statistics */}
<section>
  <h2 className="mb-4 text-xl font-semibold text-slate-800">
    Complaint Overview
  </h2>

  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">Total Complaints</p>
      <h3 className="mt-2 text-3xl font-bold text-slate-900">--</h3>
    </div>

    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">In Progress</p>
      <h3 className="mt-2 text-3xl font-bold text-blue-600">--</h3>
    </div>

    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">Resolved</p>
      <h3 className="mt-2 text-3xl font-bold text-green-600">--</h3>
    </div>

  </div>
</section>

{/* Recent Campus Complaints */}
<section>
  <div className="mb-4 flex items-center justify-between">
    <h2 className="text-xl font-semibold text-slate-800">
      Recent Campus Complaints
    </h2>

    <Link
      href="/student/complaints"
      className="text-sm font-medium text-blue-600 hover:underline"
    >
      View All
    </Link>
  </div>

  <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
    <h3 className="font-semibold text-slate-800">
      No complaints to display yet
    </h3>

    <p className="mt-2 text-sm text-slate-500">
      Recent campus complaints will appear here.
    </p>

    <Link
      href="/student/submit-complaint"
      className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      Submit a Complaint
    </Link>
  </div>
</section>

    </div>
  );
}
