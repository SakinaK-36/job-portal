import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import CandidateRow from "./CandidateRow";
import HiringStatusToggle from "@/components/HiringStatusToggle";

export const revalidate = 0;

export default async function RecruiterDashboardPage() {
  const session = await auth();

  if (!session?.user?.id || (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN")) {
    redirect("/unauthorized");
  }

  const profile = await prisma.recruiterProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    redirect("/");
  }

  const applications = await prisma.application.findMany({
    where: {
      job: { recruiterId: profile.id },
    },
    include: {
      job: { select: { title: true, skills: true } },
      seeker: {
        include: {
          user: { select: { id: true, email: true } },
        },
      },
    },
    orderBy: { appliedAt: "desc" },
  });

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Applicant Tracking System</h1>
          <p className="text-gray-500 text-sm mt-1">
            Review submissions and advance candidates across hiring stages for {profile.companyName}
          </p>
        </div>
        <Link
          href="/recruiter/jobs/new"
          className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
        >
          + Post New Position
        </Link>
      </div>

      <div className="mb-6">
        <HiringStatusToggle initialIsHiring={profile.isHiring} />
      </div>

      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3.5 px-4">Candidate</th>
                <th className="py-3.5 px-4">Applied Role</th>
                <th className="py-3.5 px-4">Skills & ATS Match</th>
                <th className="py-3.5 px-4">Resume</th>
                <th className="py-3.5 px-4">Stage Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-500 text-sm">
                    No active applications received yet.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <CandidateRow key={app.id} application={app} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}