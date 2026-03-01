"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card, Input, Textarea } from "@/components/ui";

export default function NewIdeaPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSave(asDraft: boolean) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Error al guardar");
        setLoading(false);
        return;
      }
      if (asDraft) {
        router.push(`/ideas/${data.id}/edit`);
      } else {
        await fetch(`/api/ideas/${data.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "PENDING_EDIT" }),
        });
        router.push(`/ideas/${data.id}`);
      }
      router.refresh();
    } catch {
      setError("Error al guardar");
      setLoading(false);
    }
  }

  async function handlePublish() {
    if (!title.trim() || !description.trim() || !category.trim()) {
      setError("Completa todos los campos obligatorios");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Error al crear");
        setLoading(false);
        return;
      }
      await fetch(`/api/ideas/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PUBLISHED" }),
      });
      router.push(`/ideas/${data.id}`);
      router.refresh();
    } catch {
      setError("Error al publicar");
      setLoading(false);
    }
  }

  return (
    <div>
      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/dashboard" className="hover:text-primary">Dashboard</Link>
        <span className="mx-2">/</span>
        <Link href="/ideas" className="hover:text-primary">Ideas</Link>
        <span className="mx-2">/</span>
        <span>Nueva idea</span>
      </nav>

      <h1 className="font-montserrat font-bold text-primary text-3xl mb-6">Nueva idea</h1>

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
          <p className="text-sm text-gray-500">Estado: Borrador</p>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-4">
            <Button
              type="button"
              onClick={() => handleSave(true)}
              disabled={loading}
            >
              Guardar como borrador
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleSave(false)}
              disabled={loading}
            >
              Marcar como pendiente de edición
            </Button>
            <Button
              type="button"
              onClick={handlePublish}
              disabled={loading}
            >
              Marcar como lista
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
