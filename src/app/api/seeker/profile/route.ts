import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.seekerProfile.findUnique({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ profile });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { firstName, lastName, headline, skills, resumeUrl, isOpenToWork } = body;

  const profile = await prisma.seekerProfile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      firstName,
      lastName,
      headline,
      skills,
      resumeUrl,
      isOpenToWork: isOpenToWork ?? true,
    },
    update: {
      firstName,
      lastName,
      headline,
      skills,
      resumeUrl,
      isOpenToWork: isOpenToWork ?? true,
    },
  });

  return NextResponse.json({ profile });
}