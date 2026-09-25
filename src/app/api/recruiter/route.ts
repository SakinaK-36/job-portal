import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id || (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { isHiring } = await req.json();

  const updatedProfile = await prisma.recruiterProfile.update({
    where: { userId: session.user.id },
    data: { isHiring },
  });

  return NextResponse.json({ isHiring: updatedProfile.isHiring });
}