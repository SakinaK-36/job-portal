import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4">
      <h1 className="text-4xl font-extrabold text-red-600 dark:text-red-400">403 - Forbidden</h1>
      <p className="text-gray-600 dark:text-gray-400 mt-2 mb-6">
        You do not have administrative credentials to view this area.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-violet-700 transition"
      >
        Return to Home
      </Link>
    </div>
  );
}