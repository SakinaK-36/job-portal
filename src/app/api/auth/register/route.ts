import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["JOB_SEEKER", "RECRUITER"]),
  name: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: data.role,
        },
      });

      if (data.role === "JOB_SEEKER") {
        const [firstName, ...rest] = data.name.split(" ");
        await tx.seekerProfile.create({
          data: {
            userId: user.id,
            firstName: firstName || "Applicant",
            lastName: rest.join(" ") || "",
          },
        });
      } else if (data.role === "RECRUITER") {
        await tx.recruiterProfile.create({
          data: {
            userId: user.id,
            companyName: data.name,
          },
        });
      }

      return user;
    });

    return NextResponse.json(
      { success: true, userId: newUser.id },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}