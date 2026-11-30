/**
 * Scene data for the Mayoka scroll-scrub journey.
 *
 * Multi-leg from ONE continuous drone film: the master take was cut into six
 * contiguous pieces, so every seam is an exact rendered frame. Each poster is
 * the first frame of the ENCODED clip beside it.
 *
 * Keep this array a module constant.
 */
import type {
  ScrollScrubScene,
  ScrollScrubTheme,
} from "./components/ScrollScrub";

export const scrollScrubTheme: ScrollScrubTheme = {
  accent: "#E07A55",
  background: "#0E1830",
  ink: "#F5EFE4",
  muted: "#CFC6B6",
};

const w = (n: string) => ({
  clip: `/assets/world/scene-${n}.mp4`,
  mobileClip: `/assets/world/scene-${n}-mobile.mp4`,
  mobilePoster: `/assets/world/scene-${n}-mobile-poster.jpg`,
  poster: `/assets/world/scene-${n}-poster.jpg`,
});

export const scrollScrubScenes: ScrollScrubScene[] = [
  {
    ...w("01"),
    id: "arrivee",
    kicker: "Hôtel & résidences · Kribi, Cameroun",
    label: "Mayoka",
    title: "Mayoka",
    body: "Trente-deux suites posées entre la forêt équatoriale et l'Atlantique. Faites défiler, on vous emmène.",
    scroll: 1.6,
  },
  {
    ...w("02"),
    id: "promontoire",
    kicker: "I. L'arrivée",
    label: "Le promontoire",
    title: "De la mer, une forme.",
    body: "Au bout de la grande plage de Kribi, un promontoire de roche noire. C'est là que la maison a pris racine.",
    scroll: 1.4,
  },
  {
    ...w("03"),
    id: "matiere",
    kicker: "II. La matière",
    label: "La matière",
    title: "L'argile et le chaume.",
    body: "Murs de latérite damée, toits coniques tressés à la main, colonnes d'iroko sculptées par des artisans de l'Ouest.",
    tags: ["Latérite", "Raphia", "Iroko"],
    align: "right",
    scroll: 1.4,
  },
  {
    ...w("04"),
    id: "seuil",
    kicker: "III. Le seuil",
    label: "Le seuil",
    title: "Une pièce dehors.",
    body: "Une piscine de quarante mètres qui se confond avec l'océan, puis les grandes portes sculptées, toujours ouvertes.",
    scroll: 1.4,
  },
  {
    ...w("05"),
    id: "chefferie",
    kicker: "IV. La grande case",
    label: "La chefferie",
    title: "La chefferie, en silence.",
    body: "Le hall reprend la grande case bamiléké : un volume qui monte vers la lumière, des tentures ndop indigo, un trône d'accueil.",
    align: "right",
    scroll: 1.4,
  },
  {
    ...w("06"),
    id: "vivre",
    kicker: "V. La suite",
    label: "Venez",
    title: "Venez le vivre.",
    body: "Chaque suite s'ouvre sur sa loggia et sur l'horizon. Il ne reste qu'à choisir vos dates.",
    scroll: 1.6,
    actions: (
      <>
        <a className="mk-cta-sun" href="#reserver">
          <span>Réserver un séjour</span>
        </a>
        <a className="mk-cta-line" href="#suites">
          Voir les suites
        </a>
      </>
    ),
  },
];
