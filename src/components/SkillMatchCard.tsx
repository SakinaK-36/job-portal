import { calculateSkillMatch } from "@/lib/skillMatcher";

export default function SkillMatchCard({
  jobSkills,
  candidateSkills,
  isLoggedIn,
}: {
  jobSkills?: string | null;
  candidateSkills?: string | null;
  isLoggedIn: boolean;
}) {
  if (!isLoggedIn) {
    return (
      <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200">
          Sign in to check your skill alignment
        </p>
        <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
          See how your qualifications compare against the requirements for this position.
        </p>
      </div>
    );
  }

  const { matchedSkills, missingSkills, matchPercentage, totalJobSkills } = calculateSkillMatch(
    jobSkills,
    candidateSkills
  );

  if (totalJobSkills === 0) return null;

  const getScoreColor = () => {
    if (matchPercentage >= 75) return "text-emerald-600 dark:text-emerald-400 border-emerald-500";
    if (matchPercentage >= 40) return "text-amber-600 dark:text-amber-400 border-amber-500";
    return "text-rose-600 dark:text-rose-400 border-rose-500";
  };

  return (
    <div className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white text-sm">
            Skill Compatibility Match
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {matchedSkills.length} of {totalJobSkills} key skills detected from your profile
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getScoreColor()}`}>
          {matchPercentage}% Match
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {matchedSkills.map((s, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-medium"
          >
            ✓ {s}
          </span>
        ))}
        {missingSkills.map((s, idx) => (
          <span
            key={idx}
            className="inline-flex items-center text-xs px-2.5 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
          >
            + {s}
          </span>
        ))}
      </div>
    </div>
  );
}