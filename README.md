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
- `/user/@usuario` portafolio publicado (siempre la vista de visitante, también para su dueño)
- `/user/@usuario/editor` editor (solo el dueño; para el resto, página 404 sin cambiar la URL)
- `/user/@usuario/proyecto` detalle de un proyecto
- `/nueva-cuenta` alta por invitación o primer ingreso con Google (solo se elige el usuario)
- `/admin` administración (solo administradores; para el resto, 404)
- `/cuenta` mi cuenta · `/buscar?q=` búsqueda por @usuario · `/recuperar` deshacer un cambio de correo

## Cuentas de la semilla
- `administrador@edenia.com` / usuario `administrador` / `12345678` (admin, sin portafolio)
- `cdxts.v1@gmail.com` / usuario `cyndxts` / `12345678`

Sin `BREVO_API_KEY`, en desarrollo los correos (códigos, invitaciones, avisos) se imprimen en la consola de `npm run dev`.

## Estructura
- `app/` páginas y rutas de API
- `components/` interfaz
- `services/` acceso a datos y validación (servidor)
- `lib/` auth, BD, correo, S3 y tema
- `db/` esquema SQL y seed
