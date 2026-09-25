"use client";

import { useState } from "react";
import Link from "next/link";
import { ApplicationStatus } from "@prisma/client";
import { OpenToWorkBadge } from "@/components/Badges";
import { calculateSkillMatch } from "@/lib/skillMatcher";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function CandidateRow({ application: initialApp }: { application: any }) {
  const [app, setApp] = useState(initialApp);
  const [updating, setUpdating] = useState(false);

  const { matchPercentage } = calculateSkillMatch(
    app.job?.skills,
    app.seeker?.skills
  );

  const getScoreBadge = () => {
    if (matchPercentage >= 75) {
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800";
    }
    if (matchPercentage >= 40) {
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800";
    }
    return "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800";
  };

  async function handleStatusChange(nextStatus: ApplicationStatus) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setApp((prev: typeof initialApp) => ({ ...prev, status: nextStatus }));
      }
    } catch (err) {
      console.error("Failed to update status", err);
    } finally {
      setUpdating(false);
    }
  }

  const candidateUserId = app.seeker?.user?.id || app.seeker?.userId;

  return (
    <tr className="border-b dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition">
      {/* Candidate Name & OpenToWork */}
      <td className="py-4 px-4 align-top">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900 dark:text-white">
              {app.seeker?.firstName} {app.seeker?.lastName}
            </span>
            {app.seeker?.isOpenToWork && <OpenToWorkBadge />}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {app.seeker?.headline || app.seeker?.user?.email}
          </p>
        </div>
      </td>

      {/* Applied Job Role */}
      <td className="py-4 px-4 align-top text-sm text-gray-700 dark:text-gray-300">
        {app.job?.title}
      </td>

      {/* Skills & ATS Compatibility */}
      <td className="py-4 px-4 align-top">
        <div className="flex flex-col items-start gap-1.5">
          <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${getScoreBadge()}`}>
            {matchPercentage}% ATS Match
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 max-w-[240px] leading-relaxed">
            {app.seeker?.skills || "No skills listed"}
          </span>
        </div>
      </td>

      {/* Resume Document Link */}
      <td className="py-4 px-4 align-top">
        <a
          href={app.resumeUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
        >
          View Resume &rarr;
        </a>
      </td>

      {/* Stage Status & InMail Action */}
      <td className="py-4 px-4 align-top">
        <div className="flex flex-col items-start gap-2">
          <select
            value={app.status}
            disabled={updating}
            onChange={(e) => handleStatusChange(e.target.value as ApplicationStatus)}
            className="text-xs font-medium border dark:border-gray-700 rounded-lg p-1.5 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="SUBMITTED">Submitted</option>
            <option value="REVIEWING">Reviewing</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="INTERVIEWING">Interviewing</option>
            <option value="OFFERED">Offered</option>
            <option value="REJECTED">Rejected</option>
          </select>

          {candidateUserId && (
            <Link
              href={`/messages?contactId=${candidateUserId}`}
              className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:underline inline-flex items-center gap-1 transition"
            >
              💬 InMail
            </Link>
          )}
        </div>
      </td>
    </tr>
  );
}