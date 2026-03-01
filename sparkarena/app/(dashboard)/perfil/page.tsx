"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar, Card, Chip } from "@/components/ui";

type Idea = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
};

type PerfilData = {
  user: { name: string; email: string; level: number };
  ideas: Idea[];
  votesCount: number;
  reactionsReceived: number;
};

export default function PerfilPage() {
  const [data, setData] = useState<PerfilData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/api/perfil")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="py-12 text-center text-text-main">Cargando perfil...</div>
    );
  }

  const filteredIdeas = statusFilter === "all"
    ? data.ideas
    : data.ideas.filter((i) => i.status === statusFilter);

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
        <Avatar name={data.user.name} size="lg" />
        <div>
          <h1 className="font-montserrat font-bold text-primary text-2xl">{data.user.name}</h1>
          <p className="text-gray-500 text-sm">{data.user.email}</p>
          <span className="inline-block mt-2 px-3 py-1 bg-secondary text-white rounded-full text-sm font-medium">
            Nivel {data.user.level}
          </span>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="font-montserrat font-medium text-primary text-xl mb-4">Resumen de actividad</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <span className="text-2xl text-secondary">💡</span>
              <div>
                <p className="text-2xl font-bold text-primary">{data.ideas.length}</p>
                <p className="text-sm text-text-main">Ideas creadas</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <span className="text-2xl text-primary">⚔️</span>
              <div>
                <p className="text-2xl font-bold text-primary">{data.votesCount}</p>
                <p className="text-sm text-text-main">Duelos participados</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <span className="text-2xl text-secondary">👍</span>
              <div>
                <p className="text-2xl font-bold text-primary">{data.reactionsReceived}</p>
                <p className="text-sm text-text-main">Reacciones recibidas</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h2 className="font-montserrat font-medium text-primary text-xl">Mis Ideas</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="all">Todas</option>
            <option value="PUBLISHED">Publicadas</option>
            <option value="DRAFT">Borradores</option>
            <option value="PENDING_EDIT">Pendientes</option>
          </select>
        </div>

        {filteredIdeas.length === 0 ? (
          <Card>
            <p className="text-center text-text-main py-8">
              No tienes ideas. <Link href="/ideas/new" className="text-accent hover:underline">Crea tu primera idea</Link>
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredIdeas.map((idea) => (
              <Card key={idea.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <Link href={`/ideas/${idea.id}`} className="font-medium text-primary hover:underline">
                    {idea.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <Chip status={idea.status as "DRAFT" | "PENDING_EDIT" | "PUBLISHED"} />
                    <span className="text-sm text-gray-500">
                      {new Date(idea.createdAt).toLocaleDateString("es-ES")}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {(idea.status === "DRAFT" || idea.status === "PENDING_EDIT") && (
                    <Link href={`/ideas/${idea.id}/edit`}>
                      <button className="px-4 py-2 text-sm font-medium border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors">
                        Editar
                      </button>
                    </Link>
                  )}
                  <Link href={`/ideas/${idea.id}`}>
                    <button className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-secondary transition-colors">
                      Ver detalle
                    </button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
