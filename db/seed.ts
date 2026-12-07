// BORRA TODA LA BASE y la recrea: Better Auth + tablas de Edenia + catálogos + cuentas iniciales. Uso: npm run seed
import { readFileSync } from "node:fs";

const ACCOUNTS = [
  // Cuenta de administración aparte: no tiene portafolio.
  { email: "administrador@edenia.com", username: "administrador", password: "12345678", role: "admin", profile: false },
  // Portafolio vacío y sin publicar: se arma y publica desde /user/@cyndxts/editor.
  { email: "cdxts.v1@gmail.com", username: "cyndxts", password: "12345678", role: "user", profile: true },
];

// Tecnologías: frameworks, librerías, bases de datos, servicios y herramientas (no lenguajes).
const TECH = [
  "React", "Next.js", "Vue", "Nuxt", "Angular", "Svelte", "SvelteKit", "Astro", "Remix", "SolidJS", "Qwik", "Alpine.js", "jQuery", "Htmx",
  "Tailwind CSS", "Bootstrap", "Sass", "Material UI", "Chakra UI", "shadcn/ui", "Ant Design", "Styled Components", "Framer Motion", "GSAP", "Three.js",
  "Redux", "Zustand", "TanStack Query", "Vite", "Webpack", "Turborepo",
  "Node.js", "Bun", "Deno", "Express", "NestJS", "Fastify", "Hono", "Django", "Flask", "FastAPI", "Spring Boot", "Quarkus", "Laravel",
  "Symfony", "Ruby on Rails", "ASP.NET Core", ".NET", "Gin", "Phoenix", "Actix",
  "React Native", "Expo", "Flutter", "Ionic", "Capacitor", "Jetpack Compose", "SwiftUI", "Electron", "Tauri", "Qt", "WPF", "Unity", "Unreal Engine", "Godot",
  "PostgreSQL", "MySQL", "MariaDB", "SQLite", "SQL Server", "Oracle", "MongoDB", "Redis", "Cassandra", "DynamoDB", "Elasticsearch", "Neo4j",
  "Firebase", "Supabase", "Neon", "PlanetScale", "Appwrite", "Prisma", "Drizzle", "Sequelize", "TypeORM", "Mongoose", "Hibernate",
  "GraphQL", "Apollo", "tRPC", "gRPC", "REST", "WebSockets", "Socket.IO", "RabbitMQ", "Kafka",
  "Docker", "Kubernetes", "Terraform", "AWS", "Google Cloud", "Azure", "Vercel", "Netlify", "Render", "Railway", "Cloudflare", "Heroku", "DigitalOcean",
  "Nginx", "GitHub Actions", "GitLab CI", "Jenkins", "Linux",
  "Jest", "Vitest", "Playwright", "Cypress", "Testing Library", "JUnit", "Pytest", "Storybook",
  "TensorFlow", "PyTorch", "scikit-learn", "Keras", "Pandas", "NumPy", "OpenCV", "Hugging Face", "LangChain", "OpenAI API", "Ollama",
  "Better Auth", "Auth0", "Clerk", "Stripe", "Mercado Pago", "Brevo", "Resend", "Twilio", "Figma", "Arduino", "Raspberry Pi",
];
const LANGS = [
  "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust", "Kotlin", "Swift", "Dart", "PHP", "Ruby", "Scala", "Elixir",
  "Haskell", "Lua", "R", "MATLAB", "Julia", "Perl", "Bash", "PowerShell", "SQL", "HTML", "CSS", "Assembly", "Objective-C", "Zig", "Clojure",
  "F#", "Visual Basic", "Prolog", "Solidity", "GDScript", "Erlang", "OCaml", "Fortran", "COBOL",
];
const cap = (u: string) => u[0].toUpperCase() + u.slice(1);

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("El seed está bloqueado en producción.");
  process.env.EDENIA_SEED = "1";
  const { pool } = await import("../lib/db");
  const { auth } = await import("../lib/auth");
  const { getMigrations } = await import("better-auth/db/migration");
  const { randomColor } = await import("../lib/color");

  await pool.query("drop schema public cascade; create schema public;");
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  await pool.query(readFileSync("db/schema.sql", "utf8"));
  await pool.query("insert into catalog (kind, name) select 'tech', unnest($1::text[]) union all select 'lang', unnest($2::text[])", [TECH, LANGS]);
  console.log(`catálogo: ${TECH.length} tecnologías y ${LANGS.length} lenguajes`);

  for (const a of ACCOUNTS) {
    const r = await auth.api.signUpEmail({ body: { email: a.email, password: a.password, name: a.username, username: a.username } });
    await pool.query(`update "user" set role=$1, "emailVerified"=true where id=$2`, [a.role, r.user.id]);
    if (a.profile) await pool.query("insert into profiles (auth_user_id, username, display_name, avatar_color) values ($1,$2,$3,$4)", [r.user.id, a.username, cap(a.username), randomColor()]);
    console.log("creada:", a.email, `(${a.role})`);
  }
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
