import { ScrollScrub } from "./components/ScrollScrub";
import { MayokaAfterFilm, MayokaHeader } from "./components/mayoka-site";
import { scrollScrubScenes, scrollScrubTheme } from "./scenes";

// The film is the spine: scroll flies the camera from the Kribi coast into a
// suite, chapters read over it, then the editorial sections take over.
export function App() {
  return (
    <div className="mk-page">
      <MayokaHeader />
      <main>
        <ScrollScrub scenes={scrollScrubScenes} theme={scrollScrubTheme} />
        <MayokaAfterFilm />
      </main>
    </div>
  );
}
