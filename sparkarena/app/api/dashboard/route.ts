import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const [ideasCount, userIdeas, userVotes, topIdeas] = await Promise.all([
    prisma.idea.count({ where: { status: "PUBLISHED" } }),
    prisma.idea.count({ where: { authorId: session.user.id } }),
    prisma.vote.count({ where: { userId: session.user.id } }),
    prisma.idea.findMany({
      where: { status: "PUBLISHED" },
      include: { author: { select: { name: true } } },
      orderBy: [{ duelWins: "desc" }, { duelTotal: "desc" }],
      take: 5,
    }),
  ]);

  const userReactionsReceived = await prisma.reaction.count({
    where: {
      idea: { authorId: session.user.id },
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { level: true },
  });

  return NextResponse.json({
    ideasActive: ideasCount,
    userIdeas,
    userVotes,
    userReactionsReceived,
    userLevel: user?.level ?? 1,
    topIdeas,
  });
}
