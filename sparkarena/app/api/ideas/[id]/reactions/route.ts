import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const reactionSchema = z.object({
  type: z.enum(["LIKE", "LOVE"]),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id: ideaId } = await params;

  const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
  if (!idea) {
    return NextResponse.json({ error: "Idea no encontrada" }, { status: 404 });
  }
  if (idea.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Solo puedes reaccionar a ideas publicadas" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { type } = reactionSchema.parse(body);

    const existing = await prisma.reaction.findUnique({
      where: {
        userId_ideaId: { userId: session.user.id, ideaId },
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Ya has reaccionado a esta idea" },
        { status: 400 }
      );
    }

    await prisma.reaction.create({
      data: {
        userId: session.user.id,
        ideaId,
        type,
      },
    });

    const reactions = await prisma.reaction.findMany({
      where: { ideaId },
    });
    const likeCount = reactions.filter((r) => r.type === "LIKE").length;
    const loveCount = reactions.filter((r) => r.type === "LOVE").length;

    return NextResponse.json({ likeCount, loveCount });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }
    console.error("Reaction error:", error);
    return NextResponse.json({ error: "Error al registrar reacción" }, { status: 500 });
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id: ideaId } = await params;

  const reaction = await prisma.reaction.findUnique({
    where: {
      userId_ideaId: { userId: session.user.id, ideaId },
    },
  });

  return NextResponse.json({ reaction: reaction?.type ?? null });
}
