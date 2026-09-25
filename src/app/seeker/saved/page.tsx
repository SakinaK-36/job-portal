import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import BookmarkButton from "@/components/BookmarkButton";

export const revalidate = 0;

export default async function SavedJobsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const savedListings = await prisma.savedJob.findMany({
    where: { userId: session.user.id },
    include: {
      job: {
        include: {
          recruiter: { select: { companyName: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Saved Jobs</h1>
        <p className="text-gray-500 text-sm mt-1">Review opportunities you have bookmarked for later.</p>
      </div>

      <div className="grid gap-4">
        {savedListings.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-xl border border-dashed dark:border-gray-800 text-gray-500">
            You haven&apos;t saved any jobs yet.{" "}
            <Link href="/jobs" className="text-blue-600 hover:underline">
              Explore open positions
            </Link>
          </div>
        ) : (
          savedListings.map(({ job }) => (
            <div
              key={job.id}
              className="p-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-purple-600 dark:text-purple-400">
                  {job.recruiter.companyName}
                </span>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                  {job.title}
                </h2>
                <div className="flex flex-wrap gap-2 items-center mt-2 text-xs text-gray-500">
                  <span className="bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md font-medium">
                    {job.locationType}
                  </span>
                  {job.location && <span>• {job.location}</span>}
                  {job.salaryMin && (
                    <span>
                      • ${job.salaryMin.toLocaleString()} -${job.salaryMax?.toLocaleString()} /yr
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-stretch md:self-auto">
                <BookmarkButton jobId={job.id} initialSaved={true} />
                <Link
                  href={`/jobs/${job.id}`}
                  className="px-5 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}