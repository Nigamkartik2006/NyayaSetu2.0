
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [evidenceUrls, setEvidenceUrls] = useState({});
  const [evidenceErrors, setEvidenceErrors] = useState({});

  // Case Management states
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState(false);

  // Fetch complaint details
  useEffect(() => {
    async function fetchComplaint() {
      try {
        const response = await fetch(`/api/complaints/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch complaint");
        }

        const complaintData = data.complaint;

        setComplaint(complaintData);
        setNewStatus(complaintData.status);

        // Fetch secure URL for each evidence file
        const evidence = complaintData.evidence || [];

        const results = await Promise.all(
          evidence.map(async (file) => {
            const evidenceId = file.id || file._id;

            if (!evidenceId) {
              return {
                id: null,
                error: "Evidence ID missing",
              };
            }

            try {
              const res = await fetch(
                `/api/complaints/${id}/evidence/${evidenceId}`
              );

              const result = await res.json();

              if (!res.ok) {
                throw new Error(
                  result.message || "Unable to load evidence"
                );
              }

              return {
                id: evidenceId,
                url: result.url,
              };
            } catch (err) {
              return {
                id: evidenceId,
                error: err.message,
              };
            }
          })
        );

        const urls = {};
        const errors = {};

        results.forEach((result) => {
          if (!result.id) return;

          if (result.url) {
            urls[result.id] = result.url;
          } else {
            errors[result.id] = result.error;
          }
        });

        setEvidenceUrls(urls);
        setEvidenceErrors(errors);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchComplaint();
    }
  }, [id]);

  // Update complaint status
  async function handleStatusUpdate() {
    if (!newStatus || newStatus === complaint.status) {
      return;
    }

    try {
      setUpdating(true);
      setStatusMessage("");
      setStatusError(false);

      const response = await fetch(`/api/complaints/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update complaint status"
        );
      }

      // Update complaint in frontend
      setComplaint((prev) => ({
        ...prev,
        status: data.complaint.status,
      }));

      setNewStatus(data.complaint.status);
      setStatusMessage("Complaint status updated successfully!");

    } catch (err) {
      setStatusError(true);
      setStatusMessage(err.message);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <p className="p-6">Loading complaint details...</p>;
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-600">{error}</p>

        <button
          onClick={() => router.back()}
          className="mt-4 rounded-lg border px-4 py-2"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!complaint) {
    return <p className="p-6">Complaint not found.</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
      >
        ← Back to Complaints
      </button>

      {/* Complaint Information */}
      <div>
        <p className="font-medium text-blue-600">
          {complaint.displayId ||
            `Complaint #${complaint._id?.slice(-6).toUpperCase()}`}
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          {complaint.title}
        </h1>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
            {complaint.status}
          </span>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
            {complaint.priority} Priority
          </span>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
            {complaint.category}
          </span>
        </div>
      </div>

      {/* Case Management */}
      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Case Management
        </h2>

        <div className="mt-4 space-y-4">

          <div>
            <p className="text-sm text-gray-500">
              Current Status
            </p>

            <span className="mt-2 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
              {complaint.status}
            </span>
          </div>

          <div>
            <label
              htmlFor="complaint-status"
              className="mb-2 block text-sm font-medium"
            >
              Update Complaint Status
            </label>

            <select
              id="complaint-status"
              value={newStatus}
              onChange={(e) => {
                setNewStatus(e.target.value);
                setStatusMessage("");
              }}
              disabled={updating}
              className="w-full rounded-lg border p-3"
            >
              <option value="SUBMITTED">
                Submitted
              </option>

              <option value="UNDER_REVIEW">
                Under Review
              </option>

              <option value="IN_PROGRESS">
                In Progress
              </option>

              <option value="RESOLVED">
                Resolved
              </option>

              <option value="REJECTED">
                Rejected
              </option>
            </select>
          </div>

          <button
            onClick={handleStatusUpdate}
            disabled={
              updating || newStatus === complaint.status
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updating ? "Updating..." : "Update Status"}
          </button>

          {statusMessage && (
            <p
              className={`text-sm ${
                statusError ? "text-red-600" : "text-green-600"
              }`}
            >
              {statusMessage}
            </p>
          )}

        </div>
      </section>

      {/* Complaint Description */}
      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Complaint Description
        </h2>

        <p className="mt-3 whitespace-pre-wrap text-gray-700">
          {complaint.description}
        </p>
      </section>

      {/* Complainant Information */}
      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Complainant Information
        </h2>

        <div className="mt-3 space-y-2 text-sm">
          <p>
            <strong>Name:</strong>{" "}
            {complaint.submittedBy?.name || "Not available"}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {complaint.submittedBy?.email || "Not available"}
          </p>
        </div>
      </section>

      {/* Assignment Information */}
      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Assignment Information
        </h2>

        <div className="mt-3 space-y-2 text-sm">
          <p>
            <strong>Assigned Official:</strong>{" "}
            {complaint.assignedTo?.name || "Not assigned"}
          </p>

          {complaint.assignedTo?.email && (
            <p>
              <strong>Email:</strong> {complaint.assignedTo.email}
            </p>
          )}
        </div>
      </section>

      {/* Evidence Files */}
      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Evidence Files
        </h2>

        {!complaint.evidence?.length ? (
          <p className="mt-3 text-sm text-gray-500">
            No evidence submitted.
          </p>
        ) : (
          <div className="mt-4 grid gap-5">

            {complaint.evidence.map((file, index) => {
              const evidenceId = file.id || file._id;
              const url = evidenceUrls[evidenceId];
              const fileError = evidenceErrors[evidenceId];

              return (
                <div
                  key={evidenceId || index}
                  className="rounded-lg border bg-gray-50 p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">
                        {file.fileName}
                      </p>

                      <p className="text-sm text-gray-500">
                        {file.fileType}
                      </p>
                    </div>

                    <span className="text-xs text-gray-500">
                      {file.uploadedAt
                        ? new Date(
                            file.uploadedAt
                          ).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  {fileError ? (
                    <p className="text-sm text-red-600">
                      {fileError}
                    </p>
                  ) : !url ? (
                    <p className="text-sm text-gray-500">
                      Loading evidence...
                    </p>
                  ) : file.fileType === "IMAGE" ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={url}
                        alt={file.fileName}
                        className="max-h-96 w-full rounded-lg object-contain"
                      />

                      <p className="mt-2 text-xs text-blue-600">
                        Click to view full image
                      </p>
                    </a>
                  ) : file.fileType === "VIDEO" ? (
                    <video
                      src={url}
                      controls
                      preload="metadata"
                      className="max-h-96 w-full rounded-lg"
                    >
                      Your browser does not support video playback.
                    </video>
                  ) : file.fileType === "DOCUMENT" ? (
                    <div>
                      <iframe
                        src={url}
                        title={file.fileName}
                        className="h-[500px] w-full rounded-lg border bg-white"
                      />

                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-sm text-blue-600 underline"
                      >
                        Open PDF in new tab
                      </a>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Preview not supported for this file.
                    </p>
                  )}
                </div>
              );
            })}

          </div>
        )}
      </section>

      {/* Submission Information */}
      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Submission Information
        </h2>

        <p className="mt-3 text-sm text-gray-600">
          Submitted on:{" "}
          {new Date(complaint.createdAt).toLocaleString()}
        </p>
      </section>

    </div>
  );
}
