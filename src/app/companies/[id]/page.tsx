import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { HiringBadge } from "@/components/Badges";
import BookmarkButton from "@/components/BookmarkButton";
import { auth } from "@/lib/auth";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export const revalidate = 0;

export default async function CompanyProfilePage({ params }: Props) {
  const { id } = await params;
  const session = await auth();

  const recruiter = await prisma.recruiterProfile.findUnique({
    where: { id },
    include: {
      jobs: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!recruiter) {
    notFound();
  }

  const savedJobIds = session?.user?.id
    ? (
        await prisma.savedJob.findMany({
          where: { userId: session.user.id },
          select: { jobId: true },
        })
      ).map((s) => s.jobId)
    : [];

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/jobs"
          className="text-sm font-medium text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition inline-flex items-center gap-1.5"
        >
          &larr; Back to all open jobs
        </Link>
      </div>

      {/* Company Header Card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 md:p-8 shadow-sm mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-2">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-md">
              {recruiter.companyName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
                  {recruiter.companyName}
                </h1>
                {recruiter.isHiring && <HiringBadge />}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {recruiter.jobs.length} active open position{recruiter.jobs.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {recruiter.website && (
            <a
              href={recruiter.website}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition inline-flex items-center gap-1.5"
            >
              Visit Website &rarr;
            </a>
          )}
        </div>
      </div>

      {/* Open Positions List */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Open Positions at {recruiter.companyName}
        </h2>

        {recruiter.jobs.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-gray-900 border border-dashed dark:border-gray-800 rounded-2xl text-gray-500 text-sm">
            This company does not currently have any active open positions.
          </div>
        ) : (
          <div className="grid gap-4">
            {recruiter.jobs.map((job) => (
              <div
                key={job.id}
                className="p-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm transition hover:-translate-y-1 hover:shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white hover:text-blue-600 transition">
                    <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                  </h3>
                  <div className="flex flex-wrap gap-2 items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md font-medium text-gray-700 dark:text-gray-300">
                      {job.locationType}
                    </span>
                    {job.location && <span>• {job.location}</span>}
                    {job.salaryMin && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        • ${job.salaryMin.toLocaleString()} -${job.salaryMax?.toLocaleString()} /yr
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-stretch md:self-auto">
                  <BookmarkButton
                    jobId={job.id}
                    initialSaved={savedJobIds.includes(job.id)}
                  />
                  <Link
                    href={`/jobs/${job.id}`}
                    className="px-5 py-2.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-center shadow-xs"
                  >
                    View & Apply
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}