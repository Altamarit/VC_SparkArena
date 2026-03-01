import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({
    where: { email: "demo@sparkarena.com" },
  });

  const user = existing ?? await prisma.user.create({
    data: {
      name: "Usuario Demo",
      email: "demo@sparkarena.com",
      passwordHash: await hash("demo123", 12),
      role: "BASIC",
      level: 1,
    },
  });

  const ideaCount = await prisma.idea.count({ where: { authorId: user.id } });
  if (ideaCount === 0) {
    await prisma.idea.createMany({
      data: [
        {
          title: "App de gestión de tareas colaborativa",
          description: "Una aplicación que permite a equipos gestionar tareas en tiempo real con asignación automática y priorización por IA.",
          category: "Productividad",
          status: "PUBLISHED",
          authorId: user.id,
          duelWins: 5,
          duelTotal: 8,
        },
        {
          title: "Plataforma de mentoring interno",
          description: "Conectar empleados senior con junior para mentorías 1:1, con seguimiento de objetivos y feedback estructurado.",
          category: "RRHH",
          status: "PUBLISHED",
          authorId: user.id,
          duelWins: 3,
          duelTotal: 6,
        },
        {
          title: "Sistema de sugerencias anónimas",
          description: "Canal para que los empleados envíen sugerencias de mejora de forma anónima, con votación y seguimiento.",
          category: "Innovación",
          status: "PUBLISHED",
          authorId: user.id,
          duelWins: 4,
          duelTotal: 7,
        },
      ],
    });
  }

  console.log("Seed completado. Usuario demo: demo@sparkarena.com / demo123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
