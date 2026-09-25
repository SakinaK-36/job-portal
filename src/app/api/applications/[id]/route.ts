import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";
import { sendEmail } from "@/lib/email";

interface Props {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: Props) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id || (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { status } = body;

    if (!Object.values(ApplicationStatus).includes(status)) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    // Verify the applicant belongs to a job posted by this recruiter
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: { recruiter: true },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (session.user.role !== "ADMIN" && application.job.recruiter.userId !== session.user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const updated = await prisma.application.update({
   where: { id },
   data: { status },
   include: {
     seeker: {
       include: { user: true },
     },
   },
 });

 // Notify seeker about the stage change
 if (updated.seeker?.user?.email) {
   await sendEmail({
     to: updated.seeker.user.email,
     subject: `Update on your application for ${application.job.title}`,
     html: `
       <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
         <h2>Application Update</h2>
         <p>Hello ${updated.seeker.firstName},</p>
         <p>Your application status for <strong>${application.job.title}</strong> has been updated to:</p>
         <h3 style="color: #2563eb;">${status}</h3>
         <p>Log in to your Job Seeker Dashboard to view more details.</p>
       </div>
     `,
   });
 }

 return NextResponse.json({ success: true, application: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update status";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}