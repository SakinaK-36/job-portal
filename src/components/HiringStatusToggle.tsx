"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HiringBadge } from "@/components/Badges";

export default function HiringStatusToggle({ initialIsHiring }: { initialIsHiring: boolean }) {
  const [isHiring, setIsHiring] = useState(initialIsHiring);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  async function handleToggle(nextVal: boolean) {
    setIsHiring(nextVal);
    setUpdating(true);

    try {
      const res = await fetch("/api/recruiter/toggle-hiring", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHiring: nextVal }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("API Error:", errorData);
        throw new Error(errorData.error || "Failed to update");
      }

      const data = await res.json();
      setIsHiring(data.isHiring);
      router.refresh();
    } catch (err) {
      console.error("Failed to toggle hiring status:", err);
      setIsHiring(!nextVal); // Rollback on actual failure
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
      <div className="flex items-center gap-3">
        {isHiring ? (
          <HiringBadge />
        ) : (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-400">
            Hiring Paused
          </span>
        )}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Active Hiring Status</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Display the #Hiring badge on company listings and job cards
          </p>
        </div>
      </div>

      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={isHiring}
          disabled={updating}
          onChange={(e) => handleToggle(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
      </label>
    </div>
  );
}