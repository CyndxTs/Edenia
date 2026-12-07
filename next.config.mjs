// Los portafolios viven en /user/@usuario: así ningún usuario choca con rutas del sistema (/api, /admin…).
export default {
  async redirects() {
    return [
      { source: "/@:username", destination: "/user/@:username", permanent: true },
      { source: "/@:username/:project", destination: "/user/@:username/:project", permanent: true },
      { source: "/user/:username([a-z0-9_]+)", destination: "/user/@:username", permanent: true },
      { source: "/user/:username([a-z0-9_]+)/:project", destination: "/user/@:username/:project", permanent: true },
      { source: "/u/:username", destination: "/user/@:username", permanent: false },
      { source: "/u/:username/:project", destination: "/user/@:username/:project", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/user/@:username", destination: "/u/:username" },
      { source: "/user/@:username/editor", destination: "/u/:username/editor" },
      { source: "/user/@:username/:project", destination: "/u/:username/:project" },
    ];
  },
};
