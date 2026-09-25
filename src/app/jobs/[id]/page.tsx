import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import BookmarkButton from "@/components/BookmarkButton";
import { HiringBadge } from "@/components/Badges";
import SkillMatchCard from "@/components/SkillMatchCard";
import EasyApplyButton from "@/components/EasyApplyButton";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export const revalidate = 0;

export default async function JobDetailsPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();

  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      recruiter: {
        select: {
          id: true,
          companyName: true,
          website: true,
          isHiring: true,
        },
      },
    },
  });

  if (!job) {
    notFound();
  }

  // Retrieve Saved Status for current user
  let isSaved = false;
  if (session?.user?.id) {
    const saved = await prisma.savedJob.findUnique({
      where: {
        userId_jobId: {
          userId: session.user.id,
          jobId: job.id,
        },
      },
    });
    isSaved = Boolean(saved);
  }

  // Retrieve candidate profile & check prior applications
  let hasApplied = false;
  let seekerProfile = null;

  if (session?.user?.id && session.user.role === "JOB_SEEKER") {
    seekerProfile = await prisma.seekerProfile.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        headline: true,
        skills: true,
        resumeUrl: true,
      },
    });

    if (seekerProfile) {
      const existingApplication = await prisma.application.findFirst({
        where: {
          jobId: job.id,
          seekerId: seekerProfile.id,
        },
      });
      hasApplied = Boolean(existingApplication);
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/jobs"
          className="text-sm font-medium text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition inline-flex items-center gap-1.5"
        >
          &larr; Back to all open jobs
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 md:p-8 shadow-sm">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-gray-100 dark:border-gray-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                href={`/companies/${job.recruiter.id}`}
                className="text-xs uppercase tracking-wider font-bold text-purple-600 dark:text-purple-400 transition-colors hover:underline hover:text-purple-700"
              >
                {job.recruiter.companyName}
              </Link>
              {job.recruiter.isHiring && <HiringBadge />}
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
              {job.title}
            </h1>

            <div className="flex flex-wrap gap-3 items-center mt-3 text-xs text-gray-500 dark:text-gray-400">
              <span className="bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md font-medium text-gray-700 dark:text-gray-300">
                {job.locationType}
              </span>
              {job.location && <span>• {job.location}</span>}
              {job.salaryMin && (
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  • ${job.salaryMin.toLocaleString()} -${job.salaryMax?.toLocaleString()} /yr
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <BookmarkButton jobId={job.id} initialSaved={isSaved} />
            <EasyApplyButton
              jobId={job.id}
              hasApplied={hasApplied}
              profile={seekerProfile}
              isLoggedIn={Boolean(session?.user)}
            />
          </div>
        </div>

        {/* ATS Skill Match Card */}
        <div className="my-6">
          <SkillMatchCard
            jobSkills={job.skills}
            candidateSkills={seekerProfile?.skills}
            isLoggedIn={Boolean(session?.user)}
          />
        </div>

        {/* Target Skills */}
        {job.skills && (
          <div className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
              Target Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {job.skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean)
                .map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* Job Description */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
            About the Role
          </h2>
          <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
            {job.description}
          </div>
        </div>

        {/* Company Footer Info */}
        <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <div>
            Posted by{" "}
            <Link
              href={`/companies/${job.recruiter.id}`}
              className="font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition"
            >
              {job.recruiter.companyName}
            </Link>
          </div>
          {job.recruiter.website && (
            <a
              href={job.recruiter.website}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Visit Company Website &rarr;
            </a>
          )}
        </div>
      </div>
    </div>
  );
}