import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui";

async function getTopIdeas() {
  const ideas = await prisma.idea.findMany({
    where: { status: "PUBLISHED" },
    include: { author: { select: { name: true } } },
    orderBy: [{ duelWins: "desc" }, { duelTotal: "desc" }],
    take: 4,
  });
  return ideas.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description.slice(0, 120) + (i.description.length > 120 ? "..." : ""),
    author: i.author.name,
    duelWins: i.duelWins,
    duelTotal: i.duelTotal,
  }));
}

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect("/dashboard");
  }

  const ideas = await getTopIdeas();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-b from-bg-main to-[#E6FFFA] py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-montserrat font-bold text-primary text-4xl md:text-5xl mb-4">
            SparkArena: la arena donde compiten tus ideas
          </h1>
          <p className="text-text-main text-lg max-w-2xl mx-auto mb-8">
            Implementamos plataformas de participación y votación que canalizan la inteligencia
            colectiva de equipos y comunidades, facilitando la priorización de las mejores iniciativas.
          </p>
          <Link href="/login">
            <Button>Entrar a SparkArena</Button>
          </Link>
        </div>
      </section>

      {/* Ideas destacadas */}
      {ideas.length > 0 && (
        <section className="py-12 px-4 flex-1">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-montserrat font-semibold text-primary text-2xl mb-6">
              Ideas que están marcando la diferencia
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {ideas.map((idea, i) => (
                <div
                  key={idea.id}
                  className="bg-white rounded-lg shadow-card p-4 border-t-4 border-primary"
                >
                  <span className="inline-block bg-secondary/20 text-secondary text-xs font-medium px-2 py-0.5 rounded mb-2">
                    #{i + 1}
                  </span>
                  <h3 className="font-montserrat font-medium text-primary mb-1">{idea.title}</h3>
                  <p className="text-text-main text-sm mb-2 line-clamp-2">{idea.description}</p>
                  <p className="text-gray-500 text-xs">{idea.author}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-primary text-white py-8 px-4 mt-auto">
        <div className="max-w-6xl mx-auto text-center">
          <p className="font-montserrat font-medium">
            Diseñado por Grupo Eureka para impulsar la innovación colaborativa
          </p>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <Link href="#" className="hover:underline">Acerca de</Link>
            <Link href="#" className="hover:underline">Contacto</Link>
            <Link href="#" className="hover:underline">Términos</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
