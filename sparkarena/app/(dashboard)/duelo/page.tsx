"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui";

type Idea = {
  id: string;
  title: string;
  description: string;
  duelWins: number;
  duelTotal: number;
  author: { name: string };
};

type DuelData = {
  duelId: string;
  ideaA: Idea;
  ideaB: Idea;
};

export default function DueloPage() {
  const [duel, setDuel] = useState<DuelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [message, setMessage] = useState("");
  const [winnerId, setWinnerId] = useState<string | null>(null);

  function loadDuel(winner?: string) {
    setLoading(true);
    setMessage("");
    const url = winner ? `/api/duelos/next?winnerId=${winner}` : "/api/duelos/next";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setDuel(null);
          setMessage(data.error);
        } else {
          setDuel(data);
          setWinnerId(null);
        }
      })
      .catch(() => {
        setDuel(null);
        setMessage("Error al cargar duelo");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadDuel();
  }, []);

  async function handleVote(votedForId: string) {
    if (!duel || voting) return;
    setVoting(true);
    try {
      const res = await fetch("/api/duelos/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duelId: duel.duelId, votedForId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Error al votar");
        setVoting(false);
        return;
      }
      setMessage("Tu voto se ha registrado. Preparando siguiente duelo...");
      setWinnerId(votedForId);
      setTimeout(() => loadDuel(votedForId), 1500);
    } catch {
      setMessage("Error al registrar voto");
    } finally {
      setVoting(false);
    }
  }

  if (loading && !duel) {
    return (
      <div className="py-12 text-center text-text-main">Cargando duelo...</div>
    );
  }

  if (!duel && message) {
    return (
      <div>
        <h1 className="font-montserrat font-bold text-primary text-3xl mb-6">Duelo de Ideas</h1>
        <Card>
          <p className="text-center text-text-main py-8">{message}</p>
          <div className="text-center">
            <Button onClick={() => loadDuel()}>Intentar de nuevo</Button>
            <Link href="/ideas" className="inline-block mt-4 ml-4">
              <Button variant="secondary">Ir a Ideas</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!duel) return null;

  return (
    <div>
      <h1 className="font-montserrat font-bold text-primary text-3xl mb-2">Duelo de Ideas</h1>
      <p className="text-text-main mb-6">
        Elige cuál de estas dos ideas te parece mejor. Tu voto ayuda a construir el ranking.
      </p>

      {message && (
        <div className="mb-6 p-4 bg-secondary/20 text-secondary rounded-lg">{message}</div>
      )}

      <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-start">
        <Card className="border-t-4 border-primary flex flex-col">
          <h2 className="font-montserrat font-medium text-primary text-xl mb-3">
            {duel.ideaA.title}
          </h2>
          <p className="text-text-main text-sm mb-4 line-clamp-4 flex-1">{duel.ideaA.description}</p>
          <div className="text-sm text-gray-500 mb-2">
            {duel.ideaA.author.name} • ⚔️ {duel.ideaA.duelWins}/{duel.ideaA.duelTotal}
          </div>
          <Link href={`/ideas/${duel.ideaA.id}`} className="text-accent text-sm hover:underline mb-4">
            Ver más detalles
          </Link>
          <Button
            fullWidth
            onClick={() => handleVote(duel.ideaA.id)}
            disabled={voting}
          >
            Votar esta idea
          </Button>
        </Card>

        <div className="flex items-center justify-center py-4 md:py-0 md:self-center">
          <span className="text-2xl font-bold text-primary">VS</span>
        </div>

        <Card className="border-t-4 border-primary flex flex-col md:col-start-3">
          <h2 className="font-montserrat font-medium text-primary text-xl mb-3">
            {duel.ideaB.title}
          </h2>
          <p className="text-text-main text-sm mb-4 line-clamp-4 flex-1">{duel.ideaB.description}</p>
          <div className="text-sm text-gray-500 mb-2">
            {duel.ideaB.author.name} • ⚔️ {duel.ideaB.duelWins}/{duel.ideaB.duelTotal}
          </div>
          <Link href={`/ideas/${duel.ideaB.id}`} className="text-accent text-sm hover:underline mb-4">
            Ver más detalles
          </Link>
          <Button
            fullWidth
            onClick={() => handleVote(duel.ideaB.id)}
            disabled={voting}
          >
            Votar esta idea
          </Button>
        </Card>
      </div>
    </div>
  );
}
