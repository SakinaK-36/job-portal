"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface EasyApplyButtonProps {
  jobId: string;
  hasApplied: boolean;
  profile: {
    firstName: string;
    lastName: string;
    headline: string | null;
    resumeUrl: string | null;
  } | null;
  isLoggedIn: boolean;
}

export default function EasyApplyButton({
  jobId,
  hasApplied: initialHasApplied,
  profile,
  isLoggedIn,
}: EasyApplyButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [hasApplied, setHasApplied] = useState(initialHasApplied);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isLoggedIn) {
    return (
      <Link
        href="/login"
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-center transition text-sm"
      >
        Sign in to Apply
      </Link>
    );
  }

  if (hasApplied) {
    return (
      <button
        disabled
        className="px-6 py-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold rounded-xl border border-emerald-300 dark:border-emerald-800 cursor-not-allowed text-center text-sm"
      >
        ✓ Applied
      </button>
    );
  }

  if (!profile || !profile.resumeUrl) {
    return (
      <Link
        href="/seeker/profile"
        className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-center transition text-xs flex items-center justify-center gap-1.5"
      >
        Complete Profile to Easy Apply &rarr;
      </Link>
    );
  }

  async function handleEasyApply() {
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/jobs/${jobId}/easy-apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverLetter }),
      });

      let data: { error?: string } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error(`Server returned ${res.status}: ${res.statusText}`);
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application");
      }

      setHasApplied(true);
      setIsOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer text-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-4 h-4"
        >
          <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
        </svg>
        Easy Apply
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  1-Click Easy Apply
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Confirm the information to be shared directly with the recruiter.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg p-1"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg text-xs bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                {error}
              </div>
            )}

            <div className="space-y-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 mb-4 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Applicant:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {profile.firstName} {profile.lastName}
                </span>
              </div>
              {profile.headline && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Headline:</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[240px]">
                    {profile.headline}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Attached Resume:</span>
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View profile resume &rarr;
                </a>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                Quick Note / Pitch (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Briefly state why you're a standout fit for this role..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full border dark:border-gray-700 rounded-lg p-2.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleEasyApply}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Confirm & Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}