import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const contactId = searchParams.get("contactId");
  const currentUserId = session.user.id;

  // If specific contact thread requested
  if (contactId) {
    const thread = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: contactId },
          { senderId: contactId, receiverId: currentUserId },
        ],
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ thread, currentUserId });
  }

  // Otherwise, fetch all conversations involving the user
  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: currentUserId },
        { receiverId: currentUserId },
      ],
    },
    include: {
      sender: {
        select: {
          id: true,
          email: true,
          seekerProfile: { select: { firstName: true, lastName: true } },
          recruiterProfile: { select: { companyName: true } },
        },
      },
      receiver: {
        select: {
          id: true,
          email: true,
          seekerProfile: { select: { firstName: true, lastName: true } },
          recruiterProfile: { select: { companyName: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Build clean partner conversation list
  const partnerMap = new Map();
  for (const m of messages) {
    const partnerUser = m.senderId === currentUserId ? m.receiver : m.sender;
    if (partnerUser && !partnerMap.has(partnerUser.id)) {
      const name = partnerUser.seekerProfile
        ? `${partnerUser.seekerProfile.firstName} ${partnerUser.seekerProfile.lastName}`
        : partnerUser.recruiterProfile?.companyName || partnerUser.email;
      const subtitle = partnerUser.recruiterProfile ? "Recruiter" : "Candidate";

      partnerMap.set(partnerUser.id, {
        id: partnerUser.id,
        name,
        subtitle,
        lastMessage: m.content,
        updatedAt: m.createdAt,
      });
    }
  }

  return NextResponse.json({
    conversations: Array.from(partnerMap.values()),
    currentUserId,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { receiverId, content } = await req.json();

  if (!receiverId || !content?.trim()) {
    return NextResponse.json({ error: "Missing receiver or content" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      senderId: session.user.id,
      receiverId,
      content: content.trim(),
    },
  });

  return NextResponse.json({ success: true, message }, { status: 201 });
}