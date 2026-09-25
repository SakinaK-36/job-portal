"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OpenToWorkBadge } from "@/components/Badges";

export default function SeekerProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    headline: "",
    skills: "",
    resumeUrl: "",
    isOpenToWork: true,
  });

  useEffect(() => {
    fetch("/api/seeker/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          setForm({
            firstName: data.profile.firstName || "",
            lastName: data.profile.lastName || "",
            headline: data.profile.headline || "",
            skills: data.profile.skills || "",
            resumeUrl: data.profile.resumeUrl || "",
            isOpenToWork: data.profile.isOpenToWork ?? true,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");

    try {
      const res = await fetch("/api/seeker/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to update profile");
      setMsg("Profile saved successfully!");
      router.refresh();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Error saving profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="max-w-2xl mx-auto py-16 text-center text-gray-500">Loading profile...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Candidate Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Keep your credentials updated for 1-click recruiter applications
          </p>
        </div>
        {form.isOpenToWork && <OpenToWorkBadge />}
      </div>

      {msg && (
        <div className="mb-6 p-4 rounded-xl text-sm font-medium border bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900">
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
        {/* Open To Work Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border dark:border-gray-700">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Show Recruiters You&apos;re Open to Work</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Adds the #OpenToWork indicator beside your applications and candidate card
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={form.isOpenToWork}
              onChange={(e) => setForm({ ...form, isOpenToWork: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">First Name *</label>
            <input
              type="text"
              required
              className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">Last Name *</label>
            <input
              type="text"
              required
              className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">Professional Headline</label>
          <input
            type="text"
            placeholder="e.g. Senior Full-Stack Engineer | React & Node.js"
            className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">Skills (Comma-separated)</label>
          <input
            type="text"
            placeholder="React, TypeScript, Next.js, Node.js"
            className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5 text-gray-800 dark:text-gray-200">Resume Link or File URL</label>
          <input
            type="text"
            placeholder="/uploads/my-resume.pdf"
            className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
            value={form.resumeUrl}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
        >
          {saving ? "Saving Changes..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}