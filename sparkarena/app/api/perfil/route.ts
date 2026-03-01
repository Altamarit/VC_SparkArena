import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const [user, ideas, votesCount, reactionsReceived] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, level: true },
    }),
    prisma.idea.findMany({
      where: { authorId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vote.count({ where: { userId: session.user.id } }),
    prisma.reaction.count({
      where: { idea: { authorId: session.user.id } },
    }),
  ]);

  if (!user) {
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      name: user.name,
      email: user.email,
      level: user.level,
    },
    ideas,
    votesCount,
    reactionsReceived,
  });
}
