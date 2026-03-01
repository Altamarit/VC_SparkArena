import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const ideas = await prisma.idea.findMany({
    where: { status: "PUBLISHED" },
    include: {
      author: { select: { name: true } },
      reactions: true,
    },
  });

  const withScore = ideas.map((idea) => {
    const likeCount = idea.reactions.filter((r) => r.type === "LIKE").length;
    const loveCount = idea.reactions.filter((r) => r.type === "LOVE").length;
    const reactionBonus = likeCount + loveCount * 2;
    const duelScore = idea.duelTotal > 0 ? (idea.duelWins / idea.duelTotal) * 100 : 0;
    const score = duelScore + reactionBonus;
    return {
      ...idea,
      likeCount,
      loveCount,
      score: Math.round(score * 10) / 10,
    };
  });

  withScore.sort((a, b) => b.score - a.score);

  return NextResponse.json(withScore);
}
