
"use client";

import { useEffect, useMemo, useState } from "react";

export default function OfficialComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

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

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesSearch =
        complaint.title.toLowerCase().includes(search.toLowerCase()) ||
        complaint.displayId.toLowerCase().includes(search.toLowerCase()) ||
        complaint.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "ALL" || complaint.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [complaints, search, status]);

  if (loading) {
    return <p className="p-6">Loading complaints...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">All Complaints</h1>
        <p className="mt-2 text-gray-500">
          Manage and review institution complaints.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border p-4">
          <p className="text-sm text-gray-500">Total Complaints</p>
          <h2 className="mt-2 text-2xl font-bold">{complaints.length}</h2>
        </div>

        <div className="rounded-xl border p-4">
          <p className="text-sm text-gray-500">Pending</p>
          <h2 className="mt-2 text-2xl font-bold">
            {complaints.filter((c) =>
              ["SUBMITTED", "UNDER_REVIEW"].includes(c.status)
            ).length}
          </h2>
        </div>

        <div className="rounded-xl border p-4">
          <p className="text-sm text-gray-500">In Progress</p>
          <h2 className="mt-2 text-2xl font-bold">
            {complaints.filter((c) => c.status === "IN_PROGRESS").length}
          </h2>
        </div>

        <div className="rounded-xl border p-4">
          <p className="text-sm text-gray-500">Resolved</p>
          <h2 className="mt-2 text-2xl font-bold">
            {complaints.filter((c) => c.status === "RESOLVED").length}
          </h2>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Search by title, ID or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border px-4 py-3"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <div className="rounded-xl border p-8 text-center text-gray-500">
            No matching complaints found.
          </div>
        ) : (
          filteredComplaints.map((complaint) => (
            <div
              key={complaint.id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div>
                  <p className="text-sm font-medium text-blue-600">
                    {complaint.displayId}
                  </p>

                  <h2 className="mt-1 text-xl font-semibold">
                    {complaint.title}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    {complaint.category} · Priority: {complaint.priority}
                  </p>
                </div>

                <span className="h-fit rounded-full bg-gray-100 px-3 py-1 text-sm font-medium">
                  {complaint.status}
                </span>
              </div>

              <p className="mt-4 text-sm text-gray-700">
                {complaint.description}
              </p>

              <div className="mt-4 border-t pt-4 text-sm text-gray-600">
                <p>
                  <strong>Submitted by:</strong>{" "}
                  {complaint.submittedBy?.name || "Unknown"}
                </p>

                <p className="mt-1">
                  <strong>Email:</strong>{" "}
                  {complaint.submittedBy?.email || "Not available"}
                </p>

                <p className="mt-1">
                  <strong>Date:</strong>{" "}
                  {new Date(complaint.createdAt).toLocaleDateString()}
                </p>

                <p className="mt-1">
                  <strong>Evidence files:</strong>{" "}
                  {complaint.evidence?.length || 0}
                </p>

                <button
                  onClick={() =>
                    window.location.assign(
                      `/official/complaints/${complaint.id}`
                    )
                  }
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  View Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
