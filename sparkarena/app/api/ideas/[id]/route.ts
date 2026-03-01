import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  status: z.enum(["DRAFT", "PENDING_EDIT", "PUBLISHED"]).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const idea = await prisma.idea.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      reactions: true,
    },
  });

  if (!idea) {
    return NextResponse.json({ error: "Idea no encontrada" }, { status: 404 });
  }

  if (idea.status !== "PUBLISHED") {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || idea.authorId !== session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }
  }

  const likeCount = idea.reactions.filter((r) => r.type === "LIKE").length;
  const loveCount = idea.reactions.filter((r) => r.type === "LOVE").length;

  return NextResponse.json({
    ...idea,
    likeCount,
    loveCount,
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;

  const idea = await prisma.idea.findUnique({ where: { id } });
  if (!idea) {
    return NextResponse.json({ error: "Idea no encontrada" }, { status: 404 });
  }
  if (idea.authorId !== session.user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const data = updateSchema.parse(body);

    const updated = await prisma.idea.update({
      where: { id },
      data,
      include: { author: { select: { name: true } } },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }
    console.error("Update idea error:", error);
    return NextResponse.json({ error: "Error al actualizar" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;

  const idea = await prisma.idea.findUnique({ where: { id } });
  if (!idea) {
    return NextResponse.json({ error: "Idea no encontrada" }, { status: 404 });
  }
  if (idea.authorId !== session.user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  await prisma.idea.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
