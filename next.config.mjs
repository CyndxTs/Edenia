export default {
  async rewrites() {
    return [
      { source: "/@:username", destination: "/u/:username" },
      { source: "/@:username/:project", destination: "/u/:username/:project" },
    ];
  },
};
