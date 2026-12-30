export const ZONE_IMAGES: Record<string, string> = {
  cervicals: "/images/therapy-osteopatia.webp",
  lumbars: "/images/therapy-fisioterapia.webp",
  dorsals: "/images/therapy-rpg.webp",
  genoll: "/images/therapy-entrenador-personal.webp",
  turmell: "/images/therapy-podologia.webp",
  esquena: "/images/clinic-manual-vertical.webp",
  canell: "/images/therapy-acupuntura.webp",
};

export function teamPortrait(name: string) {
  const first = name
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return ["pere", "albert", "patricia", "frederic", "laura", "elena"].includes(first)
    ? `/images/team-${first}.webp`
    : undefined;
}
