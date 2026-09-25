import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const session = await auth();
  const role = session?.user?.role;
  const jobCount = await prisma.job.count({ where: { status: "ACTIVE" } });

  const successStories = [
    {
      name: "Aarav Sharma",
      role: "Frontend Engineer",
      company: "TechCorp Labs",
      package: "$105,000 / yr",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      story:
        "Within 2 weeks of submitting my portfolio on JobHunt, I had three interviews lined up. The real-time status tracker meant zero guessing.",
    },
    {
      name: "Priya Patel",
      role: "Product Designer",
      company: "CloudScale Systems",
      package: "$92,000 / yr",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      story:
        "Direct recruiter communication made all the difference. Being able to track every stage from review to offer gave me immense peace of mind.",
    },
    {
      name: "Rohan Verma",
      role: "Backend Architect",
      company: "Nexus Fintech",
      package: "$130,000 / yr",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      story:
        "The transparent salary bands helped me negotiate effectively. Landed a 40% salary hike on an entirely remote platform team.",
    },
  ];

  const reviews = [
    {
      author: "Elena Rostova",
      title: "Lead Technical Recruiter",
      rating: 5,
      comment:
        "The built-in ATS simplified our candidate triage. We filled two critical engineering vacancies in under 18 days.",
    },
    {
      author: "David Kim",
      title: "Full-Stack Candidate",
      rating: 5,
      comment:
        "No spam or ghost jobs. Every single listing is verified with clear salary ranges and immediate application feedback.",
    },
    {
      author: "Siddharth Nair",
      title: "DevOps Engineer",
      rating: 5,
      comment:
        "Clean, clutter-free UI with direct PDF uploads. Easily one of the smoothest recruitment experiences I've used.",
    },
  ];

  return (
    <div className="flex flex-col items-center">
      {/* 1. Hero Section */}
      <section className="w-full py-20 bg-gradient-to-b from-blue-50 via-white to-transparent dark:from-gray-900 dark:via-gray-950 dark:to-transparent text-center px-4">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
            Connecting Talent with Ambition
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
            Find Your Next Career Move Without the Friction
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 max-w-xl mx-auto">
            Discover verified tech, remote, and executive opportunities from hiring teams actively looking for candidates.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/jobs"
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl border border-black dark:border-white hover:bg-blue-700 transition shadow-sm"
            >
              Browse {jobCount} Active Jobs
            </Link>
            {!session && (
              <Link
                href="/register"
                className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border dark:border-gray-700 font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition shadow-sm"
              >
                Create Free Account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Break Line 1 */}
      <div className="w-full flex justify-center py-2 overflow-hidden">
        <div className="w-3/4 md:w-2/3 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/30 dark:via-blue-400/40 to-transparent animate-divider" />
      </div>

      {/* 2. Dynamic Role-Based Cards */}
      <section className="max-w-5xl mx-auto py-16 px-4 grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Candidates Card */}
        {role !== "RECRUITER" && (
          <div
            className={`group border border-gray-200 dark:border-gray-800 rounded-2xl p-8 bg-white dark:bg-gray-900 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-blue-400 dark:hover:border-blue-500 flex flex-col justify-between cursor-pointer ${role === "JOB_SEEKER" ? "md:col-span-2" : ""
              }`}
          >
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400">
                For Candidates
              </span>
              <h2 className="text-2xl font-bold mt-2 text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                One-click transparent applications
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                Build your candidate portfolio, submit your resume with custom notes, and track your application status live through every hiring round.
              </p>
            </div>
            <Link
              href="/jobs"
              className="mt-6 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 group-hover:gap-2 transition-all inline-flex"
            >
              Explore Open Listings <span>&rarr;</span>
            </Link>
          </div>
        )}

        {/* Recruiters Card */}
        {role !== "JOB_SEEKER" && (
          <div
            className={`group border border-gray-200 dark:border-gray-800 rounded-2xl p-8 bg-white dark:bg-gray-900 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-500 flex flex-col justify-between cursor-pointer ${role === "RECRUITER" ? "md:col-span-2" : ""
              }`}
          >
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-purple-600 dark:text-purple-400">
                For Recruiters
              </span>
              <h2 className="text-2xl font-bold mt-2 text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                Structured applicant pipelines
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                Post opportunities in minutes, review credentials directly, and move applicants between stages with our built-in Applicant Tracking System (ATS).
              </p>
            </div>
            <Link
              href={session ? "/recruiter/jobs/new" : "/register"}
              className="mt-6 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 flex items-center gap-1 group-hover:gap-2 transition-all inline-flex"
            >
              {session ? "Post an Opening" : "Register as Recruiter"} <span>&rarr;</span>
            </Link>
          </div>
        )}
      </section>

      {/* Break Line 2 */}
      <div className="w-full flex justify-center py-2 overflow-hidden">
        <div className="w-3/4 md:w-2/3 h-[1.5px] bg-gradient-to-r from-transparent via-purple-500/30 dark:via-purple-400/40 to-transparent animate-divider" />
      </div>

      {/* 3. Placed Candidates Spotlight */}
      <section className="w-full py-16 bg-gray-50/60 dark:bg-gray-900/30 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400">
              Proven Results
            </span>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
              Recently Placed Candidates
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
              Talented professionals who accelerated their career using JobHunt
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {successStories.map((story, i) => (
              <div
                key={i}
                className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-2xl shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-blue-400 dark:hover:border-blue-500 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={story.avatar}
                      alt={story.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 group-hover:scale-105 transition-transform duration-300"
                    />

                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {story.name}
                      </h3>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        {story.role}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 italic mb-4 leading-relaxed">
                    &ldquo;{story.story}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-xs">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Placed at: {story.company}
                  </span>
                  <span className="bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300 px-2 py-0.5 rounded font-medium">
                    {story.package}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Break Line 3 */}
      <div className="w-full flex justify-center py-2 overflow-hidden">
        <div className="w-3/4 md:w-2/3 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/30 dark:via-blue-400/40 to-transparent animate-divider" />
      </div>

      {/* 4. Community Reviews & Ratings */}
      <section className="max-w-5xl mx-auto py-16 px-4 w-full">
        <div className="text-center mb-12">
          <span className="text-xs uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400">
            Platform Feedback
          </span>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
            What Our Community Says
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, i) => (
            <div
              key={i}
              className="group border border-gray-200 dark:border-gray-800 rounded-2xl p-6 bg-white dark:bg-gray-900 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-500 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex text-yellow-400 mb-3 text-sm tracking-widest group-hover:scale-105 origin-left transition-transform duration-200">
                  {"★".repeat(rev.rating)}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <p className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {rev.author}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {rev.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}