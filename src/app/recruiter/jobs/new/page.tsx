"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    locationType: "Remote",
    location: "",
    salaryMin: "",
    salaryMax: "",
    skills: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (
      status === "authenticated" &&
      session?.user?.role !== "RECRUITER" &&
      session?.user?.role !== "ADMIN"
    ) {
      router.push("/unauthorized");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center text-gray-500">
        Checking permissions...
      </div>
    );
  }

  if (session?.user?.role !== "RECRUITER" && session?.user?.role !== "ADMIN") {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
          salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post job");

      router.push("/jobs");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create listing");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Post a New Opportunity</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Publish a role to attract candidates directly into your ATS pipeline
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-sm rounded-xl border border-red-200 dark:border-red-900">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
        <div>
          <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
            Position Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Senior Frontend Engineer"
            className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
              Workplace Arrangement *
            </label>
            <select
              className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={form.locationType}
              onChange={(e) => setForm({ ...form, locationType: e.target.value })}
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
              Location City / Region
            </label>
            <input
              type="text"
              placeholder="e.g. New York, NY or Worldwide"
              className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
              Minimum Salary (USD/yr)
            </label>
            <input
              type="number"
              placeholder="e.g. 80000"
              className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
              Maximum Salary (USD/yr)
            </label>
            <input
              type="number"
              placeholder="e.g. 120000"
              className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
            Skills (Comma-separated)
          </label>
          <input
            type="text"
            placeholder="React, TypeScript, GraphQL, Tailwind CSS"
            className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">
            Job Description *
          </label>
          <textarea
            rows={6}
            required
            placeholder="Outline responsibilities, prerequisites, qualifications, and perks..."
            className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 border dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Publishing..." : "Publish Job"}
          </button>
        </div>
      </form>
    </div>
  );
}