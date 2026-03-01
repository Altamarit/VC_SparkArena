"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button, Card, Chip, Avatar } from "@/components/ui";

type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  duelWins: number;
  duelTotal: number;
  likeCount: number;
  loveCount: number;
  authorId: string;
  author: { id: string; name: string };
  createdAt: string;
};

export default function IdeaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [idea, setIdea] = useState<Idea | null>(null);
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reacting, setReacting] = useState(false);

  useEffect(() => {
    fetch(`/api/ideas/${params.id}`)
      .then((r) => r.json())
      .then(setIdea)
      .catch(() => setIdea(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (idea && session) {
      fetch(`/api/ideas/${params.id}/reactions`)
        .then((r) => r.json())
        .then((d) => setMyReaction(d.reaction));
    }
  }, [idea, params.id, session]);

  async function handleReaction(type: "LIKE" | "LOVE") {
    if (myReaction || reacting || !session) return;
    setReacting(true);
    try {
      const res = await fetch(`/api/ideas/${params.id}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (res.ok) {
        setMyReaction(type);
        const data = await res.json();
        if (idea) setIdea({ ...idea, likeCount: data.likeCount, loveCount: data.loveCount });
      }
    } finally {
      setReacting(false);
    }
  }

  async function handlePublish() {
    if (!idea || idea.authorId !== session?.user?.id) return;
    try {
      await fetch(`/api/ideas/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PUBLISHED" }),
      });
      router.refresh();
      setIdea({ ...idea, status: "PUBLISHED" });
    } catch {}
  }

  if (loading || !idea) {
    return (
      <div className="py-12 text-center text-text-main">
        {loading ? "Cargando..." : "Idea no encontrada"}
      </div>
    );
  }

  const isAuthor = session?.user?.id === idea.author.id;
  const canEdit = isAuthor && (idea.status === "DRAFT" || idea.status === "PENDING_EDIT");

  return (
    <div>
      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/dashboard" className="hover:text-primary">Dashboard</Link>
        <span className="mx-2">/</span>
        <Link href="/ideas" className="hover:text-primary">Ideas</Link>
        <span className="mx-2">/</span>
        <span className="line-clamp-1">{idea.title}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 max-w-3xl">
          <div className="flex items-start justify-between gap-4 mb-4">
            <h1 className="font-montserrat font-bold text-primary text-3xl">{idea.title}</h1>
            {canEdit && (
              <div className="flex gap-2">
                <Link href={`/ideas/${params.id}/edit`}>
                  <Button variant="secondary">Editar idea</Button>
                </Link>
                <Button onClick={handlePublish}>Marcar como lista</Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <Avatar name={idea.author.name} size="sm" />
            <span className="text-text-main">{idea.author.name}</span>
            <span className="text-gray-500 text-sm">
              {new Date(idea.createdAt).toLocaleDateString("es-ES")}
            </span>
            <Chip status={idea.status as "DRAFT" | "PENDING_EDIT" | "PUBLISHED"} />
          </div>

          <div className="prose max-w-none mb-6">
            <p className="text-text-main leading-relaxed whitespace-pre-wrap">{idea.description}</p>
          </div>

          <div className="inline-block px-3 py-1 bg-gray-100 rounded-lg text-sm text-text-main">
            {idea.category}
          </div>
        </div>

        <div className="lg:w-80 space-y-4">
          <Card>
            <h3 className="font-montserrat font-medium text-primary mb-4">Métricas de la idea</h3>
            <div className="space-y-2">
              <p>👍 Me gusta: {idea.likeCount}</p>
              <p>❤️ Me gusta mucho: {idea.loveCount}</p>
              <p>⚔️ Duelos: {idea.duelWins} ganados / {idea.duelTotal} totales</p>
            </div>
          </Card>

          {idea.status === "PUBLISHED" && session && (
            <Card>
              <h3 className="font-montserrat font-medium text-primary mb-4">
                ¿Qué te parece esta idea?
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => handleReaction("LIKE")}
                  disabled={!!myReaction || reacting}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-full font-medium transition-colors ${
                    myReaction === "LIKE"
                      ? "bg-secondary text-white"
                      : "bg-gray-100 text-text-main hover:bg-gray-200"
                  }`}
                >
                  👍 Me gusta
                </button>
                <button
                  onClick={() => handleReaction("LOVE")}
                  disabled={!!myReaction || reacting}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-full font-medium transition-colors ${
                    myReaction === "LOVE"
                      ? "bg-secondary text-white"
                      : "bg-gray-100 text-text-main hover:bg-gray-200"
                  }`}
                >
                  ❤️ Me gusta mucho
                </button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
