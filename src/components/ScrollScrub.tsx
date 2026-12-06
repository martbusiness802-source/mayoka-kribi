/*
 * ScrollScrub: the visitor's scroll drives a film.
 *
 * The film is split into contiguous clips (one per chapter). Each clip is
 * fetched into a Blob (instant seeking), stacked in a sticky stage, and its
 * currentTime follows the scroll position. Neighbouring clips crossfade over a
 * short band, posters cover the stage until a real frame is painted, and
 * prefers-reduced-motion keeps posters only (no video download).
 */
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import "./scroll-scrub.css";

export interface ScrollScrubScene {
  id: string;
  label: string;
  /** Exact first frame of `clip`. */
  poster: string;
  /** Exact first frame of `mobileClip`. */
  mobilePoster?: string;
  clip: string;
  mobileClip?: string;
  title: string;
  body: string;
  kicker?: string;
  tags?: string[];
  actions?: ReactNode;
  align?: "left" | "right";
  /** Viewport heights of scroll for this chapter. */
  scroll?: number;
}

export interface ScrollScrubTheme {
  background: string;
  ink: string;
  muted: string;
  accent: string;
}

interface Runtime {
  scene: ScrollScrubScene;
  band: HTMLElement;
  layer: HTMLElement;
  start: number;
  end: number;
  target: number;
  current: number;
  visible: boolean;
  loading: boolean;
  ready: boolean;
  failed: boolean;
  source?: string;
  video?: HTMLVideoElement;
  objectUrl?: string;
  abort?: AbortController;
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const MOBILE_QUERY = "(hover: none) and (pointer: coarse), (max-width: 860px)";

export function ScrollScrub({
  scenes,
  theme,
}: {
  scenes: ScrollScrubScene[];
  theme: ScrollScrubTheme;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const jumpRef = useRef<(index: number) => void>(() => {});
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const layers = [...root.querySelectorAll<HTMLElement>("[data-ss-layer]")];
    const bands = [...root.querySelectorAll<HTMLElement>("[data-ss-band]")];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobileMq = window.matchMedia(MOBILE_QUERY);
    const sourceFor = (s: ScrollScrubScene) =>
      mobileMq.matches && s.mobileClip ? s.mobileClip : s.clip;

    const runtime: Runtime[] = scenes.map((scene, i) => ({
      scene,
      band: bands[i],
      layer: layers[i],
      start: 0,
      end: 0,
      target: 0,
      current: 0,
      visible: i === 0,
      loading: false,
      ready: false,
      failed: false,
    }));

    let destroyed = false;
    let dirty = true;
    let frame = 0;
    let rootTop = 0;
    let total = 1;
    let vh = window.innerHeight;
    let activeIndex = -1;

    const unload = (r: Runtime) => {
      r.abort?.abort();
      r.video?.remove();
      if (r.objectUrl) URL.revokeObjectURL(r.objectUrl);
      r.video = undefined;
      r.objectUrl = undefined;
      r.source = undefined;
      r.loading = r.ready = r.failed = false;
      delete r.layer.dataset.painted;
    };

    const layout = () => {
      const y = window.scrollY;
      rootTop = root.getBoundingClientRect().top + y;
      vh = window.innerHeight;
      for (const r of runtime) {
        if (r.source && r.source !== sourceFor(r.scene)) unload(r);
        const rect = r.band.getBoundingClientRect();
        r.start = rect.top + y - rootTop;
        r.end = r.start + rect.height;
      }
      total = Math.max(runtime[runtime.length - 1]?.end ?? vh, vh);
      dirty = true;
    };

    const load = async (r: Runtime) => {
      const source = sourceFor(r.scene);
      if (reduceMotion || destroyed || r.loading || r.ready || r.failed) return;
      r.loading = true;
      r.source = source;
      r.abort = new AbortController();
      try {
        const res = await fetch(source, { signal: r.abort.signal });
        if (!res.ok) throw new Error(`clip ${res.status}`);
        const blob = await res.blob();
        if (destroyed || r.source !== source) return;
        const url = URL.createObjectURL(blob);
        const video = document.createElement("video");
        video.className = "scroll-scrub__video";
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        video.src = url;
        video.addEventListener(
          "loadedmetadata",
          () => {
            r.ready = true;
            r.loading = false;
            dirty = true;
          },
          { once: true }
        );
        video.addEventListener("seeked", () => {
          r.layer.dataset.painted = "true";
        });
        video.addEventListener(
          "error",
          () => {
            unload(r);
            r.failed = true;
          },
          { once: true }
        );
        r.layer.append(video);
        r.video = video;
        r.objectUrl = url;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        r.failed = true;
        r.loading = false;
      }
    };

    const readScroll = () => {
      const y = clamp(window.scrollY - rootTop, 0, total);
      const fade = 0.12 * vh;
      let current = 0;
      runtime.forEach((r, i) => {
        if (y >= r.start) current = i;
        r.target = clamp((y - r.start) / Math.max(r.end - r.start, 1));
        const outside = y < r.start ? r.start - y : y > r.end ? y - r.end : 0;
        const opacity = reduceMotion
          ? outside === 0
            ? 1
            : 0
          : smoothstep(1 - outside / fade);
        r.visible = opacity > 0.001;
        r.layer.style.opacity = String(opacity);
        r.layer.style.zIndex = i === current ? "2" : "1";
        if (y > r.start - 1.5 * vh && y < r.end + 1.5 * vh) void load(r);
      });
      if (current !== activeIndex) {
        activeIndex = current;
        setActive(current);
      }
      root.style.setProperty("--ss-progress", String(clamp(y / total)));
    };

    const updateVideos = () => {
      for (const r of runtime) {
        const v = r.video;
        if (!v || !r.ready || v.seeking) continue;
        if (!r.visible && Math.abs(r.current - r.target) < 0.002) continue;
        r.current += (r.target - r.current) * 0.2;
        const t = clamp(r.current, 0, 0.999) * (v.duration || 1);
        if (Math.abs(v.currentTime - t) > (mobileMq.matches ? 1 / 30 : 0.008)) {
          try {
            v.currentTime = t;
          } catch {
            /* keep last painted frame */
          }
        }
      }
    };

    const tick = () => {
      if (destroyed) return;
      if (dirty) {
        dirty = false;
        readScroll();
      }
      updateVideos();
      frame = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      dirty = true;
    };
    const onGesture = () => {
      // iOS needs a gesture before seeking paints frames.
      for (const r of runtime) {
        void r.video
          ?.play()
          .then(() => r.video?.pause())
          .catch(() => {});
      }
    };

    jumpRef.current = (index: number) => {
      const r = runtime[index];
      if (!r) return;
      window.scrollTo({
        top: rootTop + r.start + 0.15 * (r.end - r.start),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", layout);
    window.addEventListener("pointerdown", onGesture, { once: true, passive: true });
    window.addEventListener("touchstart", onGesture, { once: true, passive: true });
    layout();
    frame = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", layout);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("touchstart", onGesture);
      runtime.forEach(unload);
    };
  }, [scenes]);

  const style = {
    "--ss-accent": theme.accent,
    "--ss-bg": theme.background,
    "--ss-ink": theme.ink,
    "--ss-muted": theme.muted,
  } as CSSProperties;

  return (
    <section className="scroll-scrub" ref={rootRef} style={style}>
      <div className="scroll-scrub__stage">
        <div aria-hidden="true" className="scroll-scrub__media">
          {scenes.map((s, i) => (
            <figure className="scroll-scrub__layer" data-ss-layer="" key={s.id}>
              <picture className="scroll-scrub__picture">
                {s.mobilePoster ? <source media={MOBILE_QUERY} srcSet={s.mobilePoster} /> : null}
                <img
                  alt=""
                  className="scroll-scrub__poster"
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : "auto"}
                  loading={i === 0 ? "eager" : "lazy"}
                  src={s.poster}
                />
              </picture>
            </figure>
          ))}
        </div>
        <div aria-hidden="true" className="scroll-scrub__progress">
          <span />
        </div>
        <nav aria-label="Chapitres du film" className="scroll-scrub__route">
          {scenes.map((s, i) => (
            <button
              aria-current={active === i ? "step" : undefined}
              className="scroll-scrub__route-button"
              key={s.id}
              onClick={() => jumpRef.current(i)}
              type="button"
            >
              <span>{s.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="scroll-scrub__story">
        {scenes.map((s, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <article
              className="scroll-scrub__chapter"
              data-align={s.align ?? "left"}
              data-ss-band=""
              id={s.id}
              key={s.id}
              style={{ minHeight: `${(s.scroll ?? 1.4) * 100}dvh` }}
            >
              <div className="scroll-scrub__chapter-pin">
                <div className="scroll-scrub__copy">
                  {s.kicker ? <p className="scroll-scrub__kicker">{s.kicker}</p> : null}
                  <Heading className="scroll-scrub__title">{s.title}</Heading>
                  <p className="scroll-scrub__body">{s.body}</p>
                  {s.tags?.length ? (
                    <ul className="scroll-scrub__tags">
                      {s.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  ) : null}
                  {s.actions ? <div className="scroll-scrub__actions">{s.actions}</div> : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
