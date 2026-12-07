# Edenia

Portafolios de proyectos (web, móvil, escritorio y consola) con editor por elemento, borrador y publicación.

## Stack
Next.js 15 · Better Auth · Neon (Postgres + Storage S3) · Brevo · Netlify

## Correr en local
    npm install
    cp .env.example .env   # y complétalo
    npm run seed           # BORRA la base y crea administrador y cyndxts
    npm run dev

## Rutas
- `/user/@usuario` portafolio · `/user/@usuario/proyecto` detalle
- `/admin` administración (solo administradores; para el resto responde 404)
- `/cuenta` mi cuenta · `/buscar` búsqueda

## Estructura
- `app/` páginas y rutas de API
- `components/` interfaz
- `services/` acceso a datos y validación (servidor)
- `lib/` auth, BD, correo, S3 y tema
- `db/` esquema SQL y seed
