import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendEmail } from "@/lib/email";

const applicationSchema = z.object({
  jobId: z.string().min(1),
  resumeUrl: z.string().min(1, "Resume file or URL is required"),
  coverLetter: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "You must be signed in to apply." }, { status: 401 });
    }

    if (session.user.role !== "JOB_SEEKER") {
      return NextResponse.json({ error: "Only Job Seekers can apply for jobs." }, { status: 403 });
    }

    const seeker = await prisma.seekerProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!seeker) {
      return NextResponse.json({ error: "Job seeker profile not found." }, { status: 404 });
    }

    const body = await req.json();
    const data = applicationSchema.parse(body);

    // Prevent duplicate applications
    const existingApplication = await prisma.application.findFirst({
      where: {
        jobId: data.jobId,
        seekerId: seeker.id,
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "You have already applied for this job." },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        jobId: data.jobId,
        seekerId: seeker.id,
        resumeUrl: data.resumeUrl,
        coverLetter: data.coverLetter || "",
      },
    });

    // Fetch recruiter's email and details
    const fullJob = await prisma.job.findUnique({
      where: { id: data.jobId },
      include: {
        recruiter: {
          include: { user: true },
        },
      },
    });

    if (fullJob?.recruiter?.user?.email) {
      await sendEmail({
        to: fullJob.recruiter.user.email,
        subject: `New Candidate Applied: ${fullJob.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <h2>New Application Received!</h2>
            <p>A candidate has just applied for <strong>${fullJob.title}</strong>.</p>
            <p><strong>Candidate:</strong> ${seeker.firstName} ${seeker.lastName}</p>
            <p><strong>Cover Note:</strong> ${data.coverLetter || "None provided"}</p>
            <p><a href="${data.resumeUrl}">Click here to view their resume</a></p>
            <hr />
            <p style="font-size: 12px; color: #888;">Review candidates directly from your recruiter ATS dashboard.</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit application";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}