export interface SkillMatchResult {
  matchedSkills: string[];
  missingSkills: string[];
  matchPercentage: number;
  totalJobSkills: number;
}

export function calculateSkillMatch(
  jobSkillsRaw?: string | null,
  candidateSkillsRaw?: string | null
): SkillMatchResult {
  if (!jobSkillsRaw) {
    return {
      matchedSkills: [],
      missingSkills: [],
      matchPercentage: 100,
      totalJobSkills: 0,
    };
  }

  const jobSkills = jobSkillsRaw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (jobSkills.length === 0) {
    return {
      matchedSkills: [],
      missingSkills: [],
      matchPercentage: 100,
      totalJobSkills: 0,
    };
  }

  const candidateSkills = (candidateSkillsRaw || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of jobSkills) {
    if (candidateSkills.some((cs) => cs === skill || cs.includes(skill) || skill.includes(cs))) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchPercentage = Math.round((matchedSkills.length / jobSkills.length) * 100);

  return {
    matchedSkills,
    missingSkills,
    matchPercentage,
    totalJobSkills: jobSkills.length,
  };
}