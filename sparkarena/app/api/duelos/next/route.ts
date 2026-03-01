import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const winnerId = searchParams.get("winnerId");

  const published = await prisma.idea.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true },
  });

  if (published.length < 2) {
    return NextResponse.json(
      { error: "No hay suficientes ideas publicadas para crear un duelo" },
      { status: 400 }
    );
  }

  let ideaAId: string | null = null;
  let ideaBId: string | null = null;

  if (winnerId && published.some((p) => p.id === winnerId)) {
    ideaAId = winnerId;
    const others = published.filter((p) => p.id !== winnerId);
    ideaBId = others[Math.floor(Math.random() * others.length)]!.id;
  } else {
    const shuffled = [...published].sort(() => Math.random() - 0.5);
    ideaAId = shuffled[0]!.id;
    ideaBId = shuffled[1]!.id;
  }

  const [ideaA, ideaB] = await Promise.all([
    prisma.idea.findUnique({
      where: { id: ideaAId },
      include: { author: { select: { name: true } } },
    }),
    prisma.idea.findUnique({
      where: { id: ideaBId },
      include: { author: { select: { name: true } } },
    }),
  ]);

  if (!ideaA || !ideaB) {
    return NextResponse.json({ error: "Error al cargar ideas" }, { status: 500 });
  }

  const duel = await prisma.duel.create({
    data: { ideaAId, ideaBId },
  });

  return NextResponse.json({
    duelId: duel.id,
    ideaA,
    ideaB,
  });
}
