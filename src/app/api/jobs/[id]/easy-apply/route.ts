import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id && !session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const resolvedParams = await Promise.resolve(params);
    const jobId = resolvedParams?.id;

    if (!jobId) {
      return NextResponse.json({ error: "Invalid job ID provided." }, { status: 400 });
    }

    let body: { coverLetter?: string } = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }
    const { coverLetter } = body;

    // 1. Fetch Candidate Profile by userId or email
    const profile = await prisma.seekerProfile.findFirst({
      where: {
        OR: [
          session.user.id ? { userId: session.user.id } : {},
          session.user.email ? { user: { email: session.user.email } } : {},
        ],
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Please create your candidate profile before using Easy Apply." },
        { status: 400 }
      );
    }

    if (!profile.resumeUrl) {
      return NextResponse.json(
        { error: "Please add a resume link in your profile to use Easy Apply." },
        { status: 400 }
      );
    }

    // 2. Check for Existing Application
    const existing = await prisma.application.findFirst({
      where: {
        jobId,
        seekerId: profile.id,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already applied for this role." },
        { status: 400 }
      );
    }

    // 3. Create Application (status relies on schema @default)
    const application = await prisma.application.create({
      data: {
        jobId,
        seekerId: profile.id,
        resumeUrl: profile.resumeUrl,
        coverLetter: coverLetter?.trim() || null,
      },
    });

    return NextResponse.json({ success: true, application }, { status: 200 });
  } catch (error) {
    console.error("Easy apply server error:", error);
    return NextResponse.json(
      { error: "Failed to submit application. Please try again." },
      { status: 500 }
    );
  }
}