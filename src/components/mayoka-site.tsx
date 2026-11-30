import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

export function MayokaHeader() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const story = document.getElementById("apres-film");
    if (!story) return;
    const onScroll = () => {
      setSolid(story.getBoundingClientRect().top <= 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="mk-header" data-solid={solid ? "true" : "false"}>
      <a className="mk-logo" href="#arrivee" aria-label="Mayoka, retour en haut">
        <MayokaMark />
        <span>MAYOKA</span>
      </a>
      <nav className="mk-header__nav" aria-label="Navigation principale">
        <a href="#maison">La maison</a>
        <a href="#suites">Suites</a>
        <a href="#experiences">Expériences</a>
        <a href="#infos">Infos</a>
      </nav>
      <a className="mk-cta-pill" href="#reserver">
        <span className="mk-cta-pill__dot" aria-hidden="true" />
        Réserver
      </a>
    </header>
  );
}

/** Monogram: a conical roof over a horizon line, drawn as a single glyph. */
export function MayokaMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="mk-mark"
      height={size}
      viewBox="0 0 32 32"
      width={size}
    >
      <path d="M16 3 L28 17 H4 Z" fill="currentColor" />
      <path d="M8 17 V25 H24 V17" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M2 29 H30" stroke="var(--mk-sun)" strokeWidth="2" />
      <path d="M14 25 V20 H18 V25" fill="var(--mk-sun)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Motion helpers (transform only, never opacity-gated)                */
/* ------------------------------------------------------------------ */

function useRise() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const nodes = [...document.querySelectorAll<HTMLElement>("[data-rise]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-risen", "true");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    for (const node of nodes) {
      if (node.getBoundingClientRect().top > window.innerHeight) {
        node.setAttribute("data-risen", "false");
        io.observe(node);
      }
    }
    return () => io.disconnect();
  }, []);
}

/* ------------------------------------------------------------------ */
/* Manifesto                                                           */
/* ------------------------------------------------------------------ */

function Manifesto() {
  return (
    <section className="mk-manifesto" id="maison" aria-labelledby="maison-title">
      <div className="mk-manifesto__meta" data-rise>
        <span>01</span>
        <span>La maison</span>
      </div>
      <h2 className="mk-manifesto__text" id="maison-title" data-rise>
        Mayoka est un hôtel de trente-deux suites sur un promontoire de Kribi,
        là où la forêt descend jusqu'à l'Atlantique.{" "}
        <em>
          Une architecture de terre rouge et de chaume, héritée des grandes cases
          de l'Ouest,
        </em>{" "}
        où chaque chambre possède sa loggia, ouverte sur l'horizon et abritée du
        monde.
      </h2>
      <div className="mk-manifesto__figures" data-rise>
        <Figure value="32" label="suites et villas" />
        <Figure value="40 m" label="de piscine à débordement" />
        <Figure value="7 ha" label="de forêt littorale" />
        <Figure value="2 h 30" label="depuis Douala" />
      </div>
    </section>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="mk-figure">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Marquee                                                             */
/* ------------------------------------------------------------------ */

const MATERIALS = ["Latérite", "Ndop", "Iroko", "Raphia", "Bronze", "Atlantique"];

function Marquee() {
  const row = [...MATERIALS, ...MATERIALS];
  return (
    <div className="mk-marquee" aria-label="Les matières de Mayoka" role="img">
      <div className="mk-marquee__track">
        {[0, 1].map((copy) => (
          <ul aria-hidden="true" key={copy}>
            {row.map((word, i) => (
              <li key={`${word}-${i}`} data-outline={i % 2 === 1 ? "true" : "false"}>
                {word}
                <span aria-hidden="true">◆</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Three gestures: horizontal pinned gallery                           */
/* ------------------------------------------------------------------ */

const GESTURES = [
  {
    n: "01",
    title: "Le chaume",
    text: "Des toits coniques de raphia tressé, hauts de onze mètres, qui gardent la fraîcheur naturellement.",
    img: "/assets/img/hotel.webp",
    alt: "Les pavillons à toits coniques de Mayoka au-dessus de l'océan",
  },
  {
    n: "02",
    title: "La loggia",
    text: "Chaque suite gagne une pièce dehors : une terrasse couverte, profonde, tournée vers le couchant.",
    img: "/assets/img/pool.webp",
    alt: "La piscine à débordement de Mayoka à l'heure bleue",
  },
  {
    n: "03",
    title: "Le seuil",
    text: "Des portes d'iroko sculptées de motifs bamiléké, l'araignée et la grenouille, qui protègent et accueillent.",
    img: "/assets/img/lobby.webp",
    alt: "Le grand hall de Mayoka avec ses tentures ndop",
  },
];

function Gestures() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const mq = window.matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!mq.matches) {
        track.style.transform = "";
        return;
      }
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
      const distance = track.scrollWidth - window.innerWidth;
      track.style.transform = `translate3d(${-p * distance}px,0,0)`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="mk-gestures" ref={sectionRef} aria-labelledby="gestes-title">
      <div className="mk-gestures__pin">
        <div className="mk-gestures__track" ref={trackRef}>
          <div className="mk-gestures__intro">
            <p className="mk-label">02 · Architecture</p>
            <h2 id="gestes-title">
              Trois <em>gestes</em>
            </h2>
            <p>
              Une maison dessinée avec ce que la région sait faire de mieux. Rien
              d'importé, tout est fait main entre Kribi, Foumban et Bafoussam.
            </p>
          </div>
          {GESTURES.map((g) => (
            <article className="mk-gesture" key={g.n}>
              <figure>
                <img alt={g.alt} loading="lazy" src={g.img} />
              </figure>
              <div className="mk-gesture__caption">
                <span>{g.n}</span>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Suites list with hover preview                                      */
/* ------------------------------------------------------------------ */

const SUITES = [
  {
    name: "Suite Océan",
    detail: "48 m² · loggia 22 m² · lit king",
    price: "à partir de 185 000 FCFA la nuit",
    img: "/assets/img/suite-ocean.webp",
    alt: "Suite Océan avec tête de lit sculptée et vue sur l'Atlantique",
  },
  {
    name: "Case Chefferie",
    detail: "72 m² · bain sculpté · jardin privé",
    price: "à partir de 260 000 FCFA la nuit",
    img: "/assets/img/suite-case.webp",
    alt: "Case Chefferie ronde sous toit de chaume",
  },
  {
    name: "Villa Lobé",
    detail: "140 m² · piscine privée · vue sur les chutes",
    price: "à partir de 520 000 FCFA la nuit",
    img: "/assets/img/penthouse.webp",
    alt: "Terrasse de la Villa Lobé avec piscine privée au coucher du soleil",
  },
];

function Suites() {
  const [active, setActive] = useState(0);
  return (
    <section className="mk-suites" id="suites" aria-labelledby="suites-title">
      <div className="mk-suites__head" data-rise>
        <h2 id="suites-title">
          Chaque séjour commence <em>par une loggia.</em>
        </h2>
        <p>
          Trois façons d'habiter Mayoka. Toutes regardent l'océan, toutes ont
          leur pièce dehors.
        </p>
      </div>
      <div className="mk-suites__body">
        <ol className="mk-suites__list">
          {SUITES.map((s, i) => (
            <li key={s.name}>
              <button
                aria-pressed={active === i}
                className="mk-suite-row"
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                type="button"
              >
                <span className="mk-suite-row__n">0{i + 1}</span>
                <span className="mk-suite-row__name">{s.name}</span>
                <span className="mk-suite-row__detail">{s.detail}</span>
                <span className="mk-suite-row__price">{s.price}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mk-suites__preview">
          {SUITES.map((s, i) => (
            <img
              alt={s.alt}
              data-active={active === i ? "true" : "false"}
              key={s.img}
              loading="lazy"
              src={s.img}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Above the ocean: scale-on-scroll plate                              */
/* ------------------------------------------------------------------ */

function AboveOcean() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = el.querySelector<HTMLElement>("img");
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, 1 - r.top / window.innerHeight));
      if (img) img.style.transform = `scale(${1.18 - p * 0.18})`;
      el.style.setProperty("--mk-inset", `${Math.max(0, 6 - p * 6)}vw`);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className="mk-above" ref={ref} aria-labelledby="above-title">
      <div className="mk-above__frame">
        <img alt="Vue depuis la Villa Lobé sur les chutes qui plongent dans l'océan" loading="lazy" src="/assets/img/penthouse.webp" />
        <div className="mk-above__copy">
          <h2 id="above-title">
            Au-dessus <em>de l'océan</em>
          </h2>
          <p>
            Depuis la Villa Lobé, on voit les chutes de la Lobé se jeter directement
            dans l'Atlantique. Un des rares endroits au monde où cela arrive.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Experiences                                                         */
/* ------------------------------------------------------------------ */

const EXPERIENCES = [
  {
    title: "La table",
    text: "Ndolé aux crevettes, bar braisé et miondo, poivre de Penja. Le chef cuisine la côte et l'Ouest.",
    img: "/assets/img/table.webp",
    alt: "Table du restaurant avec ndolé, poisson braisé et miondo",
  },
  {
    title: "Le spa",
    text: "Soins au beurre de karité et à l'huile de baobab, dans des salles de terre crue ouvertes sur la forêt.",
    img: "/assets/img/spa.webp",
    alt: "Salle de soin en latérite et bois sombre",
  },
  {
    title: "L'atelier ndop",
    text: "Une matinée avec les teinturières de l'Ouest pour comprendre l'indigo, les symboles et la patience.",
    img: "/assets/img/ndop.webp",
    alt: "Tissu ndop indigo à côté de bois sculpté et de perles",
  },
];

function Experiences() {
  return (
    <section className="mk-exp" id="experiences" aria-labelledby="exp-title">
      <div className="mk-exp__head" data-rise>
        <p className="mk-label">04 · Expériences</p>
        <h2 id="exp-title">
          Ce qu'on vient <em>chercher ici</em>
        </h2>
      </div>
      <div className="mk-exp__grid">
        {EXPERIENCES.map((x, i) => (
          <article className="mk-exp-card" data-rise key={x.title} data-offset={i}>
            <figure>
              <img alt={x.alt} loading="lazy" src={x.img} />
            </figure>
            <h3>{x.title}</h3>
            <p>{x.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Practical info                                                      */
/* ------------------------------------------------------------------ */

function Infos() {
  const rows: [string, string][] = [
    ["Adresse", "Route de la Lobé, Kribi, Région du Sud, Cameroun"],
    ["Accès", "2 h 30 de l'aéroport de Douala par l'autoroute Kribi, transfert privé inclus"],
    ["Arrivée", "à partir de 14 h, départ jusqu'à 12 h"],
    ["Langues", "français, anglais, et un peu de batanga"],
    ["Saison idéale", "de novembre à mars, mer calme et ciel clair"],
    ["Paiement", "carte, Orange Money, MTN MoMo"],
  ];
  return (
    <section className="mk-infos" id="infos" aria-labelledby="infos-title">
      <h2 id="infos-title" data-rise>
        Infos <em>pratiques</em>
      </h2>
      <dl className="mk-infos__grid">
        {rows.map(([k, v]) => (
          <div key={k} data-rise>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Reservation                                                         */
/* ------------------------------------------------------------------ */

function Reservation() {
  const [sent, setSent] = useState<string | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      "Bonjour Mayoka, je souhaite réserver :",
      `Nom : ${data.get("nom") ?? ""}`,
      `Suite : ${data.get("suite") ?? ""}`,
      `Arrivée : ${data.get("arrivee") ?? ""}`,
      `Départ : ${data.get("depart") ?? ""}`,
      `Voyageurs : ${data.get("voyageurs") ?? ""}`,
    ].join("\n");
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    setSent(url);
    window.open(url, "_blank", "noopener");
  };

  return (
    <section className="mk-book" id="reserver" aria-labelledby="book-title">
      <div className="mk-book__copy" data-rise>
        <p className="mk-label">05 · Réservation</p>
        <h2 id="book-title">
          Voyez-le <em>en vrai.</em>
        </h2>
        <p>
          Dites-nous vos dates, la conciergerie vous répond sur WhatsApp dans
          l'heure, transfert depuis Douala compris.
        </p>
      </div>
      <form className="mk-book__form" onSubmit={onSubmit}>
        <label>
          <span>Votre nom</span>
          <input autoComplete="name" name="nom" required type="text" />
        </label>
        <label>
          <span>Suite</span>
          <select defaultValue="Suite Océan" name="suite">
            {SUITES.map((s) => (
              <option key={s.name}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Arrivée</span>
          <input name="arrivee" required type="date" />
        </label>
        <label>
          <span>Départ</span>
          <input name="depart" required type="date" />
        </label>
        <label>
          <span>Voyageurs</span>
          <input defaultValue={2} max={8} min={1} name="voyageurs" type="number" />
        </label>
        <button className="mk-cta-send" type="submit">
          <span>Envoyer ma demande</span>
          <svg aria-hidden="true" height="18" viewBox="0 0 24 24" width="18">
            <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        {sent ? (
          <p className="mk-book__sent" role="status">
            Votre message est prêt. Si WhatsApp ne s'est pas ouvert,{" "}
            <a href={sent} rel="noopener noreferrer" target="_blank">
              cliquez ici
            </a>
            .
          </p>
        ) : null}
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function Footer() {
  return (
    <footer className="mk-footer">
      <div className="mk-footer__cols">
        <div>
          <p className="mk-label">Mayoka</p>
          <p>Route de la Lobé, Kribi, Cameroun</p>
        </div>
        <div>
          <p className="mk-label">Contact</p>
          <a href="#reserver">Réservations</a>
        </div>
        <div>
          <p className="mk-label">Suivre</p>
          <p>Instagram · TikTok</p>
        </div>
        <a className="mk-cta-top" href="#arrivee">
          Survoler la côte à nouveau ↑
        </a>
      </div>
      <p className="mk-footer__word" aria-hidden="true">
        MAYOKA
      </p>
      <p className="mk-footer__legal">© 2026 Mayoka Kribi. Hôtel fictif, projet de démonstration.</p>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Everything after the film                                           */
/* ------------------------------------------------------------------ */

export function MayokaAfterFilm() {
  useRise();
  return (
    <div className="mk-after" id="apres-film">
      <Manifesto />
      <Marquee />
      <Gestures />
      <Suites />
      <AboveOcean />
      <Experiences />
      <Infos />
      <Reservation />
      <Footer />
    </div>
  );
}
