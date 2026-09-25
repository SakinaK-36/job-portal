"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { data: session } = useSession();
  const role = session?.user?.role;

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
          JobHunt
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/jobs" className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition">
            Find Jobs
          </Link>

          {role === "JOB_SEEKER" && (
            <>
              <Link href="/seeker/dashboard" className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition">
                My Applications
              </Link>
              <Link href="/seeker/profile" className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition">
                My Profile
              </Link>
              <Link href="/seeker/saved" className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition">
                Saved Jobs
              </Link>
              <Link
                href="/messages"
                className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-violet-600 dark:hover:text-violet-400 transition"
              >
                Messages
              </Link>
            </>
          )}

          {role === "RECRUITER" && (
            <>
              <Link href="/recruiter/dashboard" className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition">
                Applicant ATS
              </Link>
              <Link
                href="/recruiter/jobs/new"
                className="text-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-3.5 py-2 rounded-lg hover:from-indigo-700 hover:to-violet-700 font-semibold transition shadow-sm"
              >
                + Post a Job
              </Link>
            </>
          )}

          {role === "ADMIN" && (
            <Link href="/admin" className="text-sm font-semibold text-fuchsia-600 dark:text-fuchsia-400 hover:text-fuchsia-700 dark:hover:text-fuchsia-300 transition">
              Admin Panel
            </Link>
          )}

          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-sm text-red-600 dark:text-red-400 hover:underline font-semibold"
            >
              Sign Out
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400">
                Log In
              </Link>
              <Link
                href="/register"
                className="text-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-lg hover:from-indigo-700 hover:to-violet-700 font-semibold shadow-sm"
              >
                Sign Up
              </Link>
            </div>
          )}

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}