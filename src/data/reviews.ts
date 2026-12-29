export interface SeedReview {
  id: string;
  author_name: string;
  therapy_tag: string;
  rating: number;
  quote: string;
  source: "google" | "web";
}

export const VERIFIED_REVIEWS: SeedReview[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    author_name: "Jordi Paguina Mateu",
    therapy_tag: "Fisioteràpia",
    rating: 5,
    quote:
      "Grans professionals que s'impliquen i et resolen qualsevol mal. I a més molt bona gent.",
    source: "google",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    author_name: "Xals",
    therapy_tag: "Osteopatia · Fisioteràpia",
    rating: 5,
    quote:
      "Recomanable 100x100! Grans professionals, tant en osteopatia com fisioteràpia. Per mi els millors.",
    source: "google",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    author_name: "Jordi Oliver Conti",
    therapy_tag: "Equip CAT",
    rating: 5,
    quote:
      "Super professionals, Pere, Patrícia i Albert et resolen el teu problema amb experiència i dedicació.",
    source: "google",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    author_name: "Pako C.F.",
    therapy_tag: "Osteopatia",
    rating: 5,
    quote:
      "Centre d'osteopatia recomanable al 100%. Grans professionals i per mi el millor de la comarca.",
    source: "google",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    author_name: "Ángel Millán",
    therapy_tag: "Lesió d'esquena",
    rating: 5,
    quote:
      "Llevo años tratándome una lesión de espalda y es donde consigo mejores resultados. Totalmente recomendable.",
    source: "google",
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    author_name: "Sonia Larios",
    therapy_tag: "Osteopatia · Acupuntura",
    rating: 5,
    quote:
      "Un gran profesional, sabe muy bien cada zona que trabaja tanto como osteópata, como fisioterapeuta, como acupuntor.",
    source: "google",
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    author_name: "T.",
    therapy_tag: "Osteopatia · Fisioteràpia",
    rating: 5,
    quote:
      "Me ha sorprendido la profesionalidad y eficacia con las sesiones que he tenido. 100% recomendado. El trato inmejorable.",
    source: "google",
  },
];
