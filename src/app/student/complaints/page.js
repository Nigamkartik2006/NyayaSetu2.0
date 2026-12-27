
"use client";

import { useEffect, useState } from "react";

export default function CampusComplaintsPage() {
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
    return <p className="p-6 text-slate-600">Loading campus complaints...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold text-slate-900">
          Campus Complaints
        </h1>
        <p className="mt-2 text-slate-600">
          View complaints reported across your institution.
        </p>
      </section>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Total Campus Complaints</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">
          {complaints.length}
        </h2>
      </div>

      {complaints.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-800">
            No complaints available
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Campus complaints will appear here when reported.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((complaint) => (
            <article
              key={complaint._id || complaint.id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {complaint.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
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

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {complaint.description}
              </p>

              <div className="mt-4 border-t pt-3 text-sm text-slate-500">
                Reported on:{" "}
                {new Date(complaint.createdAt).toLocaleDateString("en-IN")}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
