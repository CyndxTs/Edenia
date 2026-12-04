import type { User } from "@/services/types";
// Datos de ejemplo. Al migrar: estas listas pasan a ser tablas de Supabase.
export const USERS: User[] = [
  {
    username: "cyndxts", name: "CyndxTs", headline: "Ingeniería Informática · PUCP", location: "Lima, Perú",
    bio: "Construyo sistemas completos: de la base de datos a la interfaz, en web, móvil y escritorio.",
    skills: ["React", "TypeScript", "Supabase", "React Native", "C++/Qt"],
    links: [{ label: "GitHub", url: "https://github.com/CyndxTs" }],
    sections: [{ id: "cloud", name: "En la nube", color: "#4f2ff0", layout: "grid" }, { id: "local", name: "En mi equipo", color: "#38bdf8", layout: "list" }],
    projects: [
      { id: "morapack4d", name: "MoraPack", section: "cloud", platform: "web", runtime: "cloud", accent: "#38bdf8", // acento estimado: ajústalo
        desc: "Envíos aéreos de paquetes entre América, Europa y Asia, con seguimiento en tiempo real.",
        tech: ["Web", "Tiempo real"], repo: "https://github.com/CyndxTs/MoraPack4D", live: "https://cdx-morapack4d.onrender.com/",
        readme: "# MoraPack\n\nEnvíos aéreos de paquetes entre **América, Europa y Asia**, con seguimiento en tiempo real.\n\n## Enlaces\n- Demo: https://cdx-morapack4d.onrender.com/\n- Código: https://github.com/CyndxTs/MoraPack4D\n\n> Borrador local. Al migrar a Supabase, este texto se importa del README del repositorio." },
      { id: "reserbus", name: "Reserbus", section: "cloud", platform: "web", runtime: "cloud", accent: "#4f2ff0",
        desc: "Reserva de pasajes de bus entre Perú, Chile y Bolivia.",
        tech: ["React", "Express", "Supabase"], repo: "https://github.com/CyndxTs/Reserbus", live: "https://cdx-reserbus.vercel.app/",
        readme: "# Reserbus\n\nSistema de reserva de pasajes de bus, con rutas entre **Perú, Chile y Bolivia**.\n\n## Stack\n- Base de datos en Supabase (PostgreSQL)\n- Backend en Express\n\n## Enlaces\n- Demo: https://cdx-reserbus.vercel.app/\n- Código: https://github.com/CyndxTs/Reserbus\n\n> Borrador local. Al migrar a Supabase, este texto se importa del README del repositorio." },
    ],
  },
  { username: "demo", name: "Usuario Demo", headline: "Perfil de ejemplo", location: "Perú", bio: "Cuenta de prueba para la búsqueda.",
    skills: ["Python"], links: [], sections: [], projects: [] },
];
