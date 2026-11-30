# Mayoka Kribi

Site immersif d'un hôtel fictif à Kribi (Cameroun). Le scroll pilote un film de drone continu : la côte, l'hôtel, la piscine, le hall façon chefferie bamiléké, puis une suite face à l'océan. Viennent ensuite les sections éditoriales (maison, architecture, suites, expériences, infos, réservation WhatsApp).

Film et images générés avec Higgsfield (Seedance 2.5 pour le film 24 s en 1080p, GPT Image 2.6 pour les photos).

## Lancer en local

```bash
npm install
npm run dev
```

Le premier lancement télécharge les médias (environ 50 Mo) dans `public/assets` via `scripts/fetch-assets.mjs`. Ils ne sont pas versionnés dans git. Pour utiliser une autre archive : `MAYOKA_ASSETS_URL=https://... npm run build`.

## Structure

- `src/components/ScrollScrub.tsx` : moteur du film au scroll (clips chargés en Blob, crossfade entre chapitres, posters, mode mouvement réduit).
- `src/scenes.tsx` : les 6 chapitres du film (textes, clips, posters).
- `src/components/mayoka-site.tsx` : en-tête et sections après le film.
- `src/mayoka.css` : identité visuelle (indigo ndop, latérite, ivoire raphia ; Unbounded, Instrument Serif, Manrope).
- `DESIGN.md` : brief de design.

## Déploiement

Vercel (framework Vite). `npm run build` télécharge les médias puis construit `dist/`.
