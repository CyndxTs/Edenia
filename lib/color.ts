// Tonos con contraste suficiente para una letra blanca encima.
const PAL = ["#5b3df5", "#0369a1", "#0f766e", "#c2410c", "#be123c", "#7e22ce", "#15803d", "#a16207", "#be185d", "#1d4ed8"];
export const randomColor = () => PAL[Math.floor(Math.random() * PAL.length)];
