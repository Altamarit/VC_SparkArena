"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";

type DashboardData = {
  ideasActive: number;
  userIdeas: number;
  userVotes: number;
  userReactionsReceived: number;
  userLevel: number;
  topIdeas: {
    id: string;
    title: string;
    author: { name: string };
    duelWins: number;
    duelTotal: number;
  }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="py-12 text-center text-text-main">Cargando dashboard...</div>
    );
  }

  return (
    <div>
      <h1 className="font-montserrat font-bold text-primary text-3xl mb-2">Dashboard</h1>
      <p className="text-text-main mb-6">
        Una vista rápida del pulso creativo de tu comunidad
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <div className="flex items-center gap-3">
            <span className="text-3xl">💡</span>
            <div>
              <p className="text-2xl font-bold text-secondary">{data.ideasActive}</p>
              <p className="text-sm text-text-main">Ideas activas</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <span className="text-3xl">⚔️</span>
            <div>
              <p className="text-2xl font-bold text-primary">{data.userVotes}</p>
              <p className="text-sm text-text-main">Duelos realizados</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <span className="text-3xl">👍</span>
            <div>
              <p className="text-2xl font-bold text-primary">{data.userReactionsReceived}</p>
              <p className="text-sm text-text-main">Reacciones recibidas</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <span className="text-3xl">⭐</span>
            <div>
              <p className="text-2xl font-bold text-secondary">Nivel {data.userLevel}</p>
              <p className="text-sm text-text-main">Tu nivel</p>
            </div>
          </div>
        </Card>
      </div>

      {data.topIdeas.length > 0 && (
        <section className="mb-8">
          <h2 className="font-montserrat font-medium text-primary text-xl mb-4">Ideas destacadas</h2>
          <div className="space-y-3">
            {data.topIdeas.map((idea, i) => (
              <Link key={idea.id} href={`/ideas/${idea.id}`}>
                <Card className="hover:shadow-lg transition-shadow flex flex-row items-center justify-between">
                  <div>
                    <h3 className="font-medium text-primary">{idea.title}</h3>
                    <p className="text-sm text-gray-500">{idea.author.name}</p>
                  </div>
                  <span className="text-secondary font-medium">
                    #{i + 1} • {idea.duelWins}/{idea.duelTotal} duelos
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="bg-[#E6FFFA] border-l-4 border-accent rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-text-main">
          Participa en nuevos duelos y ayuda a elegir las mejores ideas
        </p>
        <Link href="/duelo">
          <Button variant="secondary">Ir a Duelos</Button>
        </Link>
      </div>
    </div>
  );
}
