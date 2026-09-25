import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

export const revalidate = 0;

export default async function SeekerDashboard() {
  const session = await auth();

  if (!session?.user?.id || (session.user.role !== "JOB_SEEKER" && session.user.role !== "ADMIN")) {
    redirect("/login");
  }

  const seeker = await prisma.seekerProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!seeker) {
    redirect("/login");
  }

  const applications = await prisma.application.findMany({
    where: { seekerId: seeker.id },
    include: {
      job: {
        include: {
          recruiter: {
            select: { companyName: true },
          },
        },
      },
    },
    orderBy: { appliedAt: "desc" },
  });

  const statusBadgeColor: Record<string, string> = {
    APPLIED: "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
    REVIEWING: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
    SHORTLISTED: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
    INTERVIEWING: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800",
    HIRED: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
    REJECTED: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Application Tracker</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Track real-time hiring updates for jobs you applied to
          </p>
        </div>
        <Link
          href="/jobs"
          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg text-sm font-medium hover:from-indigo-700 hover:to-violet-700 transition self-start md:self-auto"
        >
          Browse More Jobs
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
        {applications.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400">
            <p>You haven&apos;t submitted any job applications yet.</p>
            <Link href="/jobs" className="text-violet-600 dark:text-violet-400 hover:underline text-sm font-medium mt-2 inline-block">
              Explore open roles &rarr;
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b dark:border-gray-800 bg-gray-50/75 dark:bg-gray-800/50 text-xs uppercase font-semibold text-gray-500 dark:text-gray-400">
                  <th className="p-4">Company & Role</th>
                  <th className="p-4">Date Applied</th>
                  <th className="p-4">Resume Submitted</th>
                  <th className="p-4">Hiring Status</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-800 text-sm">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                    <td className="p-4">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{app.job.title}</div>
                      <div className="text-xs text-violet-600 dark:text-violet-400 font-medium">
                        {app.job.recruiter.companyName}
                      </div>
                    </td>
                    <td className="p-4 text-gray-500 dark:text-gray-400 text-xs">
                      {new Date(app.appliedAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="p-4">
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-violet-600 dark:text-violet-400 hover:underline font-medium inline-flex items-center gap-1"
                      >
                        Attached Resume ↗
                      </a>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                          statusBadgeColor[app.status] || "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}