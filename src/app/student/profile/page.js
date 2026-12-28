
"use client";

import { useEffect, useState } from "react";

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/auth/session");
        const data = await response.json();

        if (!response.ok || !data.user) {
          throw new Error("Unable to fetch profile");
        }

        setUser(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) {
    return <p className="p-6 text-slate-600">Loading profile...</p>;
  }

  if (error || !user) {
    return (
      <p className="rounded-lg bg-red-50 p-4 text-red-600">
        {error || "Profile not found"}
      </p>
    );
  }

  const details = [
    { label: "Full Name", value: user.name },
    { label: "Email Address", value: user.email },
    { label: "Role", value: user.role },
    { label: "Institution ID", value: user.institutionId || "Not assigned" },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold text-slate-900">
          My Profile
        </h1>
        <p className="mt-2 text-slate-600">
          View your account information.
        </p>
      </section>

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4 border-b pb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {user.name}
            </h2>
            <p className="text-sm text-slate-500">{user.role}</p>
          </div>
        </div>

        <div className="space-y-5">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="grid gap-1 sm:grid-cols-3"
            >
              <p className="text-sm font-medium text-slate-500">
                {detail.label}
              </p>
              <p className="text-sm font-semibold text-slate-800 sm:col-span-2">
                {detail.value}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
