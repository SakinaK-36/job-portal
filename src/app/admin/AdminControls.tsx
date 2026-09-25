"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function VerifyButton({ recruiterId, currentStatus }: { recruiterId: string; currentStatus: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggleVerification() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recruiterId, isVerified: !currentStatus }),
      });

      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      alert("Failed to update status");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggleVerification}
      disabled={loading}
      className={`text-xs px-2.5 py-1 rounded font-medium border transition disabled:opacity-50 ${
        currentStatus
          ? "border-green-300 text-green-700 bg-green-50 hover:bg-green-100"
          : "border-gray-300 text-gray-700 bg-gray-50 hover:bg-gray-100"
      }`}
    >
      {currentStatus ? "Verified ✓" : "Mark Verified"}
    </button>
  );
}

export function DeleteJobButton({ jobId }: { jobId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to remove this job listing?")) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin?jobId=${jobId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      alert("Failed to delete job");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-xs px-2.5 py-1 bg-red-50 text-red-600 rounded border border-red-200 hover:bg-red-100 transition disabled:opacity-50 font-medium"
    >
      {loading ? "Removing..." : "Delete"}
    </button>
  );
}