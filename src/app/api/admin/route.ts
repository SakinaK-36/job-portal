import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");

    if (!jobId) {
      return NextResponse.json({ error: "Job ID required." }, { status: 400 });
    }

    await prisma.job.delete({
      where: { id: jobId },
    });

    return NextResponse.json({ success: true, message: "Job listing removed." });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete job.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }

    const body = await req.json();
    const { recruiterId, isVerified } = body;

    if (!recruiterId || typeof isVerified !== "boolean") {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    const updated = await prisma.recruiterProfile.update({
      where: { id: recruiterId },
      data: { isVerified },
    });

    return NextResponse.json({ success: true, recruiter: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update recruiter.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}