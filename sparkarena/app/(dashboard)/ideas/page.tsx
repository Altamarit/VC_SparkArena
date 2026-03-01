"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button, Card, Chip } from "@/components/ui";

type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  duelWins: number;
  duelTotal: number;
  author: { id: string; name: string };
  reactions: { type: string }[];
};

export default function IdeasPage() {
  const { data: session } = useSession();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter === "mine") params.set("filter", "mine");
    if (statusFilter !== "all") params.set("status", statusFilter);
    fetch(`/api/ideas?${params}`)
      .then((r) => r.json())
      .then(setIdeas)
      .finally(() => setLoading(false));
  }, [filter, statusFilter]);

  const likeCount = (idea: Idea) => idea.reactions.filter((r) => r.type === "LIKE").length;
  const loveCount = (idea: Idea) => idea.reactions.filter((r) => r.type === "LOVE").length;

  async function handleDelete(e: React.MouseEvent, ideaId: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm("¿Eliminar esta idea?")) return;
    setDeletingId(ideaId);
    try {
      const res = await fetch(`/api/ideas/${ideaId}`, { method: "DELETE" });
      if (res.ok) {
        setIdeas((prev) => prev.filter((i) => i.id !== ideaId));
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="font-montserrat font-bold text-primary text-3xl">Ideas</h1>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg overflow-hidden border border-gray-200">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 text-sm font-medium ${filter === "all" ? "bg-primary text-white" : "bg-white text-text-main"}`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter("mine")}
              className={`px-4 py-2 text-sm font-medium ${filter === "mine" ? "bg-primary text-white" : "bg-white text-text-main"}`}
            >
              Mis ideas
            </button>
          </div>
          {filter === "mine" && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="all">Todos los estados</option>
              <option value="PUBLISHED">Publicadas</option>
              <option value="DRAFT">Borradores</option>
              <option value="PENDING_EDIT">Pendientes</option>
            </select>
          )}
          <Link href="/ideas/new">
            <Button>Nueva idea</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-text-main">Cargando...</p>
      ) : ideas.length === 0 ? (
        <Card>
          <p className="text-text-main text-center py-8">
            No hay ideas. {filter === "mine" ? "Crea tu primera idea." : "Aún no hay ideas publicadas."}
          </p>
          {filter === "mine" && (
            <div className="text-center">
              <Link href="/ideas/new">
                <Button>Nueva idea</Button>
              </Link>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ideas.map((idea) => {
            const isAuthor = session?.user?.id === idea.author.id;
            return (
              <Card
                key={idea.id}
                className="h-full hover:shadow-lg transition-shadow border-t-4 border-secondary/30 relative"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-secondary text-xl">💡</span>
                  <div className="flex items-center gap-2">
                    <Chip status={idea.status as "DRAFT" | "PENDING_EDIT" | "PUBLISHED"} />
                    {isAuthor && (
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, idea.id)}
                        disabled={deletingId === idea.id}
                        className="text-red-600 hover:text-red-700 text-xs font-medium px-2 py-1 rounded hover:bg-red-50 disabled:opacity-50"
                        title="Borrar idea"
                      >
                        {deletingId === idea.id ? "..." : "Borrar"}
                      </button>
                    )}
                  </div>
                </div>
                <Link href={`/ideas/${idea.id}`} className="block cursor-pointer">
                  <h2 className="font-montserrat font-medium text-primary text-lg mb-2 line-clamp-1 hover:underline">
                    {idea.title}
                  </h2>
                  <p className="text-text-main text-sm mb-3 line-clamp-2">{idea.description}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-2">
                    <span>{idea.author.name}</span>
                    <span>•</span>
                    <span>{idea.category}</span>
                  </div>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>👍 {likeCount(idea)}</span>
                    <span>❤️ {loveCount(idea)}</span>
                    <span>⚔️ {idea.duelWins}/{idea.duelTotal}</span>
                  </div>
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
