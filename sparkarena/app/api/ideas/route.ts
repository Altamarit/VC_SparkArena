import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1, "Título requerido"),
  description: z.string().min(1, "Descripción requerida"),
  category: z.string().min(1, "Categoría requerida"),
});

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter"); // "all" | "mine"
  const statusFilter = searchParams.get("status"); // "PUBLISHED" | "DRAFT" | "PENDING_EDIT" | "all"

  const where: Record<string, unknown> = {};

  if (filter === "mine") {
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    where.authorId = session.user.id;
    if (statusFilter && statusFilter !== "all" && ["DRAFT", "PENDING_EDIT", "PUBLISHED"].includes(statusFilter)) {
      where.status = statusFilter;
    }
  } else {
    where.status = "PUBLISHED";
  }

  const ideas = await prisma.idea.findMany({
    where,
    include: {
      author: { select: { id: true, name: true } },
      reactions: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(ideas);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, description, category } = createSchema.parse(body);

    const idea = await prisma.idea.create({
      data: {
        title,
        description,
        category,
        authorId: session.user.id,
        status: "DRAFT",
      },
      include: { author: { select: { name: true } } },
    });

    return NextResponse.json(idea);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }
    console.error("Create idea error:", error);
    return NextResponse.json({ error: "Error al crear la idea" }, { status: 500 });
  }
}
