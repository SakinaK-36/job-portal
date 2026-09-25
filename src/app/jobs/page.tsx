import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import Link from "next/link";
import BookmarkButton from "@/components/BookmarkButton";
import { HiringBadge } from "@/components/Badges";
import { auth } from "@/lib/auth";

interface Props {
  searchParams: Promise<{
    query?: string;
    type?: string;
    minSalary?: string;
  }>;
}

export const revalidate = 0;

export default async function JobsPage({ searchParams }: Props) {
  const session = await auth();
  const { query, type, minSalary } = await searchParams;

  const savedJobIds = session?.user?.id
    ? (
        await prisma.savedJob.findMany({
          where: { userId: session.user.id },
          select: { jobId: true },
        })
      ).map((s) => s.jobId)
    : [];

  const whereClause: Prisma.JobWhereInput = {
    status: "ACTIVE",
  };

  if (query) {
    whereClause.OR = [
      { title: { contains: query } },
      { description: { contains: query } },
      { skills: { contains: query } },
    ];
  }

  if (type && type !== "ALL") {
    whereClause.locationType = type;
  }

  if (minSalary) {
    whereClause.salaryMin = {
      gte: Number(minSalary),
    };
  }

  const jobs = await prisma.job.findMany({
    where: whereClause,
    include: {
      recruiter: {
        select: {
          id: true,
          companyName: true,
          isHiring: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Explore Open Opportunities</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Find matching positions by title, work arrangement, or minimum pay
        </p>
      </div>

      {/* Filter Bar */}
      <form
        method="GET"
        className="bg-white dark:bg-gray-900 p-4 rounded-xl border dark:border-gray-800 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          type="text"
          name="query"
          defaultValue={query || ""}
          placeholder="Keywords (e.g. React, Engineer)..."
          className="border dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
        />

        <select
          name="type"
          defaultValue={type || "ALL"}
          className="border dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800"
        >
          <option value="ALL">All Workplace Types</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>

        <input
          type="number"
          name="minSalary"
          defaultValue={minSalary || ""}
          placeholder="Min Salary (e.g. 60000)"
          className="border dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 dark:bg-blue-600 text-white font-medium text-sm rounded-lg hover:bg-blue-700 transition"
          >
            Filter
          </button>
          <Link
            href="/jobs"
            className="px-3 py-2 border dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center font-medium"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Job Cards */}
      <div className="grid gap-4">
        {jobs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-xl border border-dashed dark:border-gray-800 text-gray-500">
            No active positions match your search criteria.
          </div>
        ) : (
          jobs.map((job) => (
            <div
              key={job.id}
              className="p-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:border-purple-400 dark:hover:border-purple-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/companies/${job.recruiter.id}`}
                    className="text-xs uppercase tracking-wider font-bold text-purple-600 dark:text-purple-400 transition-colors hover:underline hover:text-purple-700"
                  >
                    {job.recruiter.companyName}
                  </Link>
                  {job.recruiter.isHiring && <HiringBadge />}
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                </h2>
                <div className="flex flex-wrap gap-2 items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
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
                <BookmarkButton
                  jobId={job.id}
                  initialSaved={savedJobIds.includes(job.id)}
                />
                <Link
                  href={`/jobs/${job.id}`}
                  className="px-5 py-2.5 text-sm font-semibold bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-sm group-hover:shadow text-center"
                >
                  View & Apply
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}