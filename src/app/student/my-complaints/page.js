
"use client";

import { useEffect, useState } from "react";

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMyComplaints() {
      try {
        const response = await fetch("/api/complaints/mine");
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

    fetchMyComplaints();
  }, []);

  function getStatusStyle(status) {
    switch (status) {
      case "SUBMITTED":
        return "bg-blue-100 text-blue-700";

      case "UNDER_REVIEW":
        return "bg-yellow-100 text-yellow-700";

      case "IN_PROGRESS":
        return "bg-purple-100 text-purple-700";

      case "RESOLVED":
        return "bg-green-100 text-green-700";

      case "REJECTED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  if (loading) {
    return <div className="p-6">Loading your complaints...</div>;
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Complaints
        </h1>
        <p className="mt-1 text-gray-500">
          Track the progress of complaints submitted by you.
        </p>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Total complaints submitted</p>
        <h2 className="mt-2 text-3xl font-bold text-gray-800">
          {complaints.length}
        </h2>
      </div>

      {complaints.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-700">
            No complaints yet
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            You have not submitted any complaints.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((complaint) => (
            <div
              key={complaint._id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {complaint.title}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Category: {complaint.category}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    complaint.status
                  )}`}
                >
                  {complaint.status.replaceAll("_", " ")}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {complaint.description}
              </p>

              <div className="mt-4 border-t pt-3 text-sm text-gray-500">
                Submitted on:{" "}
                {new Date(complaint.createdAt).toLocaleDateString("en-IN")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
