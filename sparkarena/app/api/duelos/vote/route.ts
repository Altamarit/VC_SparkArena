import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const voteSchema = z.object({
  duelId: z.string(),
  votedForId: z.string(),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { duelId, votedForId } = voteSchema.parse(body);

    const duel = await prisma.duel.findUnique({
      where: { id: duelId },
      include: { ideaA: true, ideaB: true },
    });

    if (!duel) {
      return NextResponse.json({ error: "Duelo no encontrado" }, { status: 404 });
    }

    if (votedForId !== duel.ideaAId && votedForId !== duel.ideaBId) {
      return NextResponse.json({ error: "Voto inválido" }, { status: 400 });
    }

    const existingVote = await prisma.vote.findUnique({
      where: {
        duelId_userId: { duelId, userId: session.user.id },
      },
    });
    if (existingVote) {
      return NextResponse.json({ error: "Ya has votado en este duelo" }, { status: 400 });
    }

    const loserId = votedForId === duel.ideaAId ? duel.ideaBId : duel.ideaAId;

    await prisma.$transaction([
      prisma.vote.create({
        data: {
          duelId,
          userId: session.user.id,
          votedForId,
        },
      }),
      prisma.duel.update({
        where: { id: duelId },
        data: { winnerId: votedForId },
      }),
      prisma.idea.update({
        where: { id: votedForId },
        data: {
          duelWins: { increment: 1 },
          duelTotal: { increment: 1 },
        },
      }),
      prisma.idea.update({
        where: { id: loserId },
        data: { duelTotal: { increment: 1 } },
      }),
    ]);

    const winner = await prisma.idea.findUnique({
      where: { id: votedForId },
      include: { author: { select: { name: true } } },
    });

    return NextResponse.json({ winner });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }
    console.error("Vote error:", error);
    return NextResponse.json({ error: "Error al registrar voto" }, { status: 500 });
  }
}
