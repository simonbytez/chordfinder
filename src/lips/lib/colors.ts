// One per person, dark enough for white text
const COLORS = ["#c9183a", "#1c6480", "#6f42a8", "#94500f", "#28714a", "#a5306f"];
export const colorOf = (id: number) => COLORS[(id - 1 + COLORS.length) % COLORS.length];
