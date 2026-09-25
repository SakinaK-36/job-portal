import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id && !session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { isHiring } = body;

    const profile = await prisma.recruiterProfile.findFirst({
      where: {
        OR: [
          session.user.id ? { userId: session.user.id } : {},
          session.user.email ? { user: { email: session.user.email } } : {},
        ],
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Recruiter profile not found" }, { status: 404 });
    }

    const updatedProfile = await prisma.recruiterProfile.update({
      where: { id: profile.id },
      data: { isHiring: Boolean(isHiring) },
    });

    return NextResponse.json({ isHiring: updatedProfile.isHiring });
  } catch (error) {
    console.error("Failed to toggle hiring status:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}