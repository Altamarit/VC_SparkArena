"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui";

type RankedIdea = {
  id: string;
  title: string;
  score: number;
  author: { name: string };
};

export default function RankingPage() {
  const [ideas, setIdeas] = useState<RankedIdea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/ranking")
      .then((r) => r.json())
      .then(setIdeas)
      .finally(() => setLoading(false));
  }, []);

  const medals = ["🥇", "🥈", "🥉"];

  if (loading) {
    return (
      <div className="py-12 text-center text-text-main">Cargando ranking...</div>
    );
  }

  return (
    <div>
      <h1 className="font-montserrat font-bold text-primary text-3xl mb-2">Ranking de Ideas</h1>
      <p className="text-text-main mb-6">
        Ordenado según los resultados de los duelos y otras métricas básicas
      </p>

      {ideas.length === 0 ? (
        <Card>
          <p className="text-center text-text-main py-8">
            Aún no hay ideas con participación en duelos.
          </p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-4 px-4 font-montserrat font-medium text-primary">Pos.</th>
                  <th className="text-left py-4 px-4 font-montserrat font-medium text-primary">Título</th>
                  <th className="text-left py-4 px-4 font-montserrat font-medium text-primary">Autor</th>
                  <th className="text-left py-4 px-4 font-montserrat font-medium text-primary">Puntuación</th>
                  <th className="text-left py-4 px-4 font-montserrat font-medium text-primary">Acción</th>
                </tr>
              </thead>
              <tbody>
                {ideas.map((idea, i) => (
                  <tr
                    key={idea.id}
                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                      i < 3 ? "bg-secondary/5" : ""
                    }`}
                  >
                    <td className="py-4 px-4">
                      {i < 3 ? (
                        <span className="text-2xl">{medals[i]}</span>
                      ) : (
                        <span className="text-text-main font-medium">{i + 1}</span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-medium text-primary">{idea.title}</td>
                    <td className="py-4 px-4 text-text-main">{idea.author.name}</td>
                    <td className="py-4 px-4">
                      <span className="font-medium text-secondary">{idea.score}</span>
                      <span className="text-gray-500 text-sm ml-1">pts</span>
                    </td>
                    <td className="py-4 px-4">
                      <Link
                        href={`/ideas/${idea.id}`}
                        className="text-accent hover:underline font-medium"
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
