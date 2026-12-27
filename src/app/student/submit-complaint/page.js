
"use client";

import { useState } from "react";

export default function SubmitComplaint() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("RAGGING");
  const [files, setFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(e) {
    setFiles(Array.from(e.target.files || []));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category);

      files.forEach((file) => {
        formData.append("evidence", file);
      });

      const response = await fetch("/api/complaints", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Complaint submission failed");
        return;
      }

      setMessage("Complaint submitted successfully!");

      setTitle("");
      setDescription("");
      setCategory("RAGGING");
      setFiles([]);

      e.target.reset();
    } catch (err) {
      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Submit a Complaint
        </h1>

        <p className="mt-2 text-slate-600">
          Share your concern with the college authorities.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-2 block font-medium">
            Complaint Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            minLength={5}
            maxLength={120}
            required
            placeholder="Enter complaint title"
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Complaint Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border p-3"
          >
            <option value="RAGGING">Ragging</option>
            <option value="HARASSMENT">Harassment</option>
            <option value="ASSAULT">Assault</option>
            <option value="CORRUPTION">Corruption</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Complaint Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            minLength={20}
            maxLength={5000}
            required
            rows={6}
            placeholder="Describe your complaint..."
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Attach Evidence (Optional)
          </label>

          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
            onChange={handleFileChange}
            className="w-full rounded-lg border p-3"
          />

          <p className="mt-2 text-sm text-slate-500">
            Maximum 5 files. Images, MP4 videos and PDF documents.
            Maximum 10 MB per file.
          </p>

          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="rounded-lg bg-slate-50 p-3 text-sm"
                >
                  {file.name} — {(file.size / (1024 * 1024)).toFixed(2)} MB
                </li>
              ))}
            </ul>
          )}
        </div>

        {message && (
          <p className="rounded-lg bg-green-50 p-3 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Complaint"}
        </button>
      </form>
    </div>
  );
}
