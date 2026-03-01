"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button, Card, Input, Textarea } from "@/components/ui";

type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  authorId: string;
};

export default function EditIdeaPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [idea, setIdea] = useState<Idea | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/ideas/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setIdea(data);
        setTitle(data.title);
        setDescription(data.description);
        setCategory(data.category);
      })
      .catch(() => setIdea(null));
  }, [params.id]);

  async function handleSave() {
    if (!idea || idea.authorId !== session?.user?.id) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/ideas/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Error al guardar");
        setLoading(false);
        return;
      }
      router.push(`/ideas/${params.id}`);
      router.refresh();
    } catch {
      setError("Error al guardar");
      setLoading(false);
    }
  }

  async function handlePublish() {
    if (!idea || idea.authorId !== session?.user?.id) return;
    if (!title.trim() || !description.trim() || !category.trim()) {
      setError("Completa todos los campos");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await fetch(`/api/ideas/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category, status: "PUBLISHED" }),
      });
      router.push(`/ideas/${params.id}`);
      router.refresh();
    } catch {
      setError("Error al publicar");
      setLoading(false);
    }
  }

  if (!idea) {
    return (
      <div className="py-12 text-center text-text-main">Cargando...</div>
    );
  }

  if (idea.authorId !== session?.user?.id) {
    return (
      <div className="py-12 text-center text-text-main">No autorizado</div>
    );
  }

  const statusLabel = idea.status === "DRAFT" ? "Borrador" : idea.status === "PENDING_EDIT" ? "Pendiente de edición" : "Publicada";

  return (
    <div>
      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/dashboard" className="hover:text-primary">Dashboard</Link>
        <span className="mx-2">/</span>
        <Link href="/ideas" className="hover:text-primary">Ideas</Link>
        <span className="mx-2">/</span>
        <Link href={`/ideas/${params.id}`} className="hover:text-primary">{idea.title}</Link>
        <span className="mx-2">/</span>
        <span>Editar</span>
      </nav>

      <h1 className="font-montserrat font-bold text-primary text-3xl mb-6">Editar idea</h1>

      <Card className="max-w-2xl">
        <form className="space-y-4">
          <Input
            label="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Escribe un título claro y conciso"
            required
          />
          <Textarea
            label="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe tu idea en detalle"
            required
          />
          <Input
            label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoría libre"
            required
          />
          <p className="text-sm text-gray-500">Estado: {statusLabel}</p>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-4">
            <Button type="button" onClick={handleSave} disabled={loading}>
              Guardar cambios
            </Button>
            {(idea.status === "DRAFT" || idea.status === "PENDING_EDIT") && (
              <Button type="button" onClick={handlePublish} disabled={loading}>
                Marcar como lista
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
