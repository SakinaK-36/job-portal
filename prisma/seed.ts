import { PrismaClient, Role, ApplicationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Populating rich database seed...");

  // Clean old records
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.seekerProfile.deleteMany();
  await prisma.recruiterProfile.deleteMany();
  await prisma.user.deleteMany();

  const defaultPassword = await bcrypt.hash("password123", 10);

  // 1. Admin Account
  await prisma.user.create({
    data: {
      email: "admin@jobhunt.com",
      passwordHash: defaultPassword,
      role: Role.ADMIN,
    },
  });

  // 2. Verified Recruiter Companies
  const techCorp = await prisma.user.create({
    data: {
      email: "recruiter@techcorp.io",
      passwordHash: defaultPassword,
      role: Role.RECRUITER,
      recruiterProfile: {
        create: {
          companyName: "TechCorp Labs",
          website: "https://techcorp.io",
          isVerified: true,
        },
      },
    },
    include: { recruiterProfile: true },
  });

  const cloudScale = await prisma.user.create({
    data: {
      email: "talent@cloudscale.com",
      passwordHash: defaultPassword,
      role: Role.RECRUITER,
      recruiterProfile: {
        create: {
          companyName: "CloudScale Systems",
          website: "https://cloudscale.com",
          isVerified: true,
        },
      },
    },
    include: { recruiterProfile: true },
  });

  const nexusFintech = await prisma.user.create({
    data: {
      email: "careers@nexusfintech.com",
      passwordHash: defaultPassword,
      role: Role.RECRUITER,
      recruiterProfile: {
        create: {
          companyName: "Nexus Fintech",
          website: "https://nexusfintech.com",
          isVerified: true,
        },
      },
    },
    include: { recruiterProfile: true },
  });

  const neuralWave = await prisma.user.create({
    data: {
      email: "hiring@neuralwave.ai",
      passwordHash: defaultPassword,
      role: Role.RECRUITER,
      recruiterProfile: {
        create: {
          companyName: "NeuralWave AI",
          website: "https://neuralwave.ai",
          isVerified: true,
        },
      },
    },
    include: { recruiterProfile: true },
  });

  // 3. Demo Job Seekers
  const alexUser = await prisma.user.create({
    data: {
      email: "alex.dev@gmail.com",
      passwordHash: defaultPassword,
      role: Role.JOB_SEEKER,
      seekerProfile: {
        create: {
          firstName: "Alex",
          lastName: "Morgan",
          headline: "Full-Stack Software Engineer | React & Node.js",
          skills: "React, Next.js, Node.js, TypeScript, MySQL, Tailwind CSS",
          resumeUrl: "/uploads/sample-alex-resume.pdf",
        },
      },
    },
    include: { seekerProfile: true },
  });

  const sarahUser = await prisma.user.create({
    data: {
      email: "sarah.design@gmail.com",
      passwordHash: defaultPassword,
      role: Role.JOB_SEEKER,
      seekerProfile: {
        create: {
          firstName: "Sarah",
          lastName: "Chen",
          headline: "Senior Product Designer & Design Systems Lead",
          skills: "Figma, UI/UX, Design Systems, Wireframing, User Testing",
          resumeUrl: "/uploads/sample-sarah-resume.pdf",
        },
      },
    },
    include: { seekerProfile: true },
  });

  // 4. Detailed Open Job Positions
  const jobsData = [
    {
      recruiterId: techCorp.recruiterProfile!.id,
      title: "Senior Full-Stack Next.js Engineer",
      locationType: "Remote",
      location: "Worldwide",
      salaryMin: 110000,
      salaryMax: 145000,
      skills: "Next.js, React, TypeScript, Prisma, PostgreSQL",
      description:
        "Join our core product team architecting cloud enterprise features. You will craft scalable App Router endpoints, work closely with our UI designers, and build clean, responsive client interactions.",
    },
    {
      recruiterId: techCorp.recruiterProfile!.id,
      title: "Frontend UI/UX Engineer",
      locationType: "Hybrid",
      location: "San Francisco, CA",
      salaryMin: 85000,
      salaryMax: 115000,
      skills: "React, Tailwind CSS, TypeScript, Framer Motion",
      description:
        "Passionate about interaction design and accessibility? You will implement performant design systems, polish design tokens, and build intuitive layouts with Tailwind and React.",
    },
    {
      recruiterId: cloudScale.recruiterProfile!.id,
      title: "Backend Platform Engineer",
      locationType: "Remote",
      location: "North America",
      salaryMin: 120000,
      salaryMax: 160000,
      skills: "Node.js, Go, MySQL, Redis, Docker, Kubernetes",
      description:
        "Architect resilient microservices and high-throughput database systems. You will optimize SQL query indexing, build caching layers with Redis, and manage Kubernetes infrastructure.",
    },
    {
      recruiterId: neuralWave.recruiterProfile!.id,
      title: "AI Solutions & Prompt Engineer",
      locationType: "Remote",
      location: "United States / Canada",
      salaryMin: 130000,
      salaryMax: 175000,
      skills: "Python, LangChain, OpenAI APIs, Vector DBs, RAG",
      description:
        "Help train, evaluate, and integrate custom LLM pipelines into production applications. Experience with retrieval-augmented generation (RAG) and embedding vector databases is strongly desired.",
    },
    {
      recruiterId: nexusFintech.recruiterProfile!.id,
      title: "Lead DevOps & Cloud Architect",
      locationType: "On-site",
      location: "New York, NY",
      salaryMin: 140000,
      salaryMax: 185000,
      skills: "AWS, Terraform, CI/CD, GitHub Actions, Docker",
      description:
        "Lead infrastructure automation, high availability failovers, SOC2 compliance security pipelines, and multi-region AWS cloud deployments for our fintech payment network.",
    },
    {
      recruiterId: nexusFintech.recruiterProfile!.id,
      title: "Senior Product Manager - Payments",
      locationType: "Hybrid",
      location: "New York, NY",
      salaryMin: 125000,
      salaryMax: 155000,
      skills: "Product Strategy, Agile, User Research, Fintech APIs",
      description:
        "Drive product vision and roadmaps for global multi-currency checkout checkout experiences. You will collaborate with engineering, compliance, and growth marketing teams.",
    },
    {
      recruiterId: techCorp.recruiterProfile!.id,
      title: "Junior QA Automation Engineer",
      locationType: "Remote",
      location: "Worldwide",
      salaryMin: 65000,
      salaryMax: 85000,
      skills: "Playwright, Cypress, JavaScript, Jest, CI/CD",
      description:
        "Write robust end-to-end integration and automated regression suites using Playwright. Ideal role for someone looking to grow into full-stack software development.",
    },
    {
      recruiterId: neuralWave.recruiterProfile!.id,
      title: "Machine Learning Engineer (Computer Vision)",
      locationType: "Remote",
      location: "Europe / Remote",
      salaryMin: 115000,
      salaryMax: 150000,
      skills: "PyTorch, OpenCV, TensorRT, Python, CNNs",
      description:
        "Develop edge computer vision algorithms for real-time video stream classification and spatial recognition. Deep learning model pruning and inference acceleration experience needed.",
    },
    {
      recruiterId: cloudScale.recruiterProfile!.id,
      title: "Product Marketing Manager",
      locationType: "Remote",
      location: "Worldwide",
      salaryMin: 90000,
      salaryMax: 120000,
      skills: "Content Strategy, SEO, B2B SaaS, Positioning",
      description:
        "Craft go-to-market strategies, product launch playbooks, technical documentation, and sales collateral for our cloud data platform.",
    },
    {
      recruiterId: nexusFintech.recruiterProfile!.id,
      title: "Information Security Analyst",
      locationType: "On-site",
      location: "Chicago, IL",
      salaryMin: 100000,
      salaryMax: 135000,
      skills: "SIEM, Penetration Testing, SOC2, Zero Trust, Linux",
      description:
        "Monitor security operations, audit access controls, investigate anomalies, and enforce regulatory financial security best practices across cloud environments.",
    },
  ];

  const createdJobs = [];
  for (const job of jobsData) {
    const created = await prisma.job.create({ data: job });
    createdJobs.push(created);
  }

  // 5. Pre-seed Sample Applications for ATS pipelines
  await prisma.application.create({
    data: {
      jobId: createdJobs[0].id,
      seekerId: alexUser.seekerProfile!.id,
      resumeUrl: "/uploads/sample-alex-resume.pdf",
      coverLetter: "Excited to apply! 5 years of full-stack experience with Next.js App Router.",
      status: ApplicationStatus.SHORTLISTED,
    },
  });

  await prisma.application.create({
    data: {
      jobId: createdJobs[1].id,
      seekerId: sarahUser.seekerProfile!.id,
      resumeUrl: "/uploads/sample-sarah-resume.pdf",
      coverLetter: "I've built three production design systems in Figma and React. Would love to bring that expertise to TechCorp.",
      status: ApplicationStatus.INTERVIEWING,
    },
  });

  console.log(`✅ Database seeded with ${createdJobs.length} active jobs and test accounts!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });