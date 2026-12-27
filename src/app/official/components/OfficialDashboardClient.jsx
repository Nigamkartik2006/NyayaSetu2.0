
"use client";

import { useEffect, useState } from "react";

export default function OfficialDashboardClient({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchComplaints() {
      try {
        const response = await fetch("/api/complaints");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch complaints");
        }

        setComplaints(data.complaints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchComplaints();
  }, []);

  const total = complaints.length;
  const pending = complaints.filter(
    (c) => c.status === "SUBMITTED" || c.status === "UNDER_REVIEW"
  ).length;
  const inProgress = complaints.filter(
    (c) => c.status === "IN_PROGRESS"
  ).length;
  const resolved = complaints.filter(
    (c) => c.status === "RESOLVED"
  ).length;

  const stats = [
    { title: "Total Complaints", value: total },
    { title: "Pending", value: pending },
    { title: "In Progress", value: inProgress },
    { title: "Resolved", value: resolved },
  ];

  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Official Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome, {user.name}
        </p>
        <p className="text-sm text-gray-500">Role: {user.role}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.title}</p>
            <h2 className="mt-2 text-3xl font-bold">{stat.value}</h2>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-4 text-xl font-semibold">
          Recent Complaints
        </h2>

        {complaints.length === 0 ? (
          <p className="rounded-xl border p-6 text-gray-500">
            No complaints found.
          </p>
        ) : (
          <div className="space-y-3">
            {complaints.slice(0, 5).map((complaint) => (
              <div
                key={complaint.id}
                className="rounded-xl border bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{complaint.title}</h3>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                    {complaint.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-gray-600">
                  Category: {complaint.category}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Submitted:{" "}
                  {new Date(complaint.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
