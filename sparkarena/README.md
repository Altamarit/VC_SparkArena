# SparkArena MVP

Plataforma de ideas con votación por comparación de pares. MVP con 14 casos de uso y 10 pantallas.

## Stack

- Next.js 14 (App Router)
- Prisma + SQLite
- NextAuth.js (credenciales)
- Tailwind CSS
- TypeScript

## Desarrollo

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno (copiar .env.example a .env)
cp .env.example .env

# Crear base de datos y generar cliente Prisma
npx prisma generate
npx prisma db push

# Opcional: datos de prueba
npm run db:seed

# Iniciar servidor
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Usuario demo (tras seed)

- Email: `demo@sparkarena.com`
- Contraseña: `demo123`

## Pantallas

- PA-01: Login/Registro
- PA-02: Layout con menú
- PA-03: Formulario nueva/editar idea
- PA-05: Dashboard
- PA-06: Listado de ideas
- PA-07: Detalle de idea (con reacciones)
- PA-08: Duelo (comparación por pares)
- PA-09: Ranking
- PA-10: Perfil
- PA-14: Página pública (landing)
