import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { VerifyButton, DeleteJobButton } from "./AdminControls";

export const revalidate = 0;

export default async function AdminDashboard() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const [totalUsers, totalJobs, totalApplications, recruiters, jobs] = await Promise.all([
    prisma.user.count(),
    prisma.job.count(),
    prisma.application.count(),
    prisma.recruiterProfile.findMany({
      include: { user: { select: { email: true } } },
      orderBy: { companyName: "asc" },
    }),
    prisma.job.findMany({
      include: { recruiter: { select: { companyName: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Platform Control Center</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Global metrics, user verification, and platform moderation
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">Total Users</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">{totalUsers}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">Total Postings</p>
          <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 mt-1">{totalJobs}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">Submitted Applications</p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">{totalApplications}</p>
        </div>
      </div>

      {/* Recruiter Verification Table */}
      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <h2 className="font-bold text-gray-900 dark:text-gray-100">Recruiters & Companies</h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b dark:border-gray-800 bg-gray-50/75 dark:bg-gray-800/50 text-xs uppercase font-semibold text-gray-500 dark:text-gray-400">
              <th className="p-3">Company</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-800">
            {recruiters.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                <td className="p-3 font-medium text-gray-900 dark:text-gray-100">{r.companyName}</td>
                <td className="p-3 text-gray-500 dark:text-gray-400 text-xs">{r.user.email}</td>
                <td className="p-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded font-semibold ${
                      r.isVerified
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {r.isVerified ? "Verified" : "Pending"}
                  </span>
                </td>
                <td className="p-3">
                  <VerifyButton recruiterId={r.id} currentStatus={r.isVerified} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Global Job Moderation Table */}
      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <h2 className="font-bold text-gray-900 dark:text-gray-100">Job Moderation</h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b dark:border-gray-800 bg-gray-50/75 dark:bg-gray-800/50 text-xs uppercase font-semibold text-gray-500 dark:text-gray-400">
              <th className="p-3">Job Title</th>
              <th className="p-3">Company</th>
              <th className="p-3">Location</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-800">
            {jobs.map((job) => (
              <tr key={job.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                <td className="p-3 font-medium text-gray-900 dark:text-gray-100">{job.title}</td>
                <td className="p-3 text-gray-600 dark:text-gray-400">{job.recruiter.companyName}</td>
                <td className="p-3 text-gray-500 dark:text-gray-400 text-xs">{job.locationType} ({job.location})</td>
                <td className="p-3">
                  <DeleteJobButton jobId={job.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}