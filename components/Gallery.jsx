"use client";
// Screenshots on a project page: a two-column wall of real screens with
// captions, and a full-size viewer when one is clicked (arrows step through,
// Escape or a click outside closes, focus goes back to the picture). It's a
// native <dialog>, so focus stays inside it and the page behind is inert.
// Each image carries its own width and height, so nothing jumps as it loads.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export default function Gallery({ items, note, name }) {
  const dlg = useRef(null);
  const opener = useRef(null);
  const [at, setAt] = useState(-1);

  const open = (i, el) => {
    opener.current = el;
    setAt(i);
  };
  const close = useCallback(() => dlg.current?.close(), []);
  const step = useCallback((d) => setAt((a) => (a + d + items.length) % items.length), [items.length]);

  useEffect(() => {
    const d = dlg.current;
    if (at >= 0 && d && !d.open) {
      d.showModal();
      document.documentElement.classList.add("view-open"); // SmoothScroll pauses while it's open
    }
  }, [at]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => {
      document.documentElement.classList.remove("view-open");
      setAt(-1);
      opener.current?.focus();
    };
    const onKey = (e) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("keydown", onKey);
    };
  }, [step]);

  const cur = at >= 0 ? items[at] : null;
  return (
    <section className="gallery" aria-label={`Screenshots of ${name}`}>
      <h2>In pictures</h2>
      {note ? <p className="note gallery-note">{note}</p> : null}
      <ul className="gallery-grid">
        {items.map((g, i) => (
          <li key={g.src} data-reveal>
            <button type="button" className="gallery-shot sticker" onClick={(e) => open(i, e.currentTarget)} aria-label={`Open full size: ${g.alt}`}>
              <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(max-width: 760px) 92vw, 340px" quality={85} />
            </button>
            <p className="gallery-cap">{g.caption}</p>
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        className="gallery-view"
        aria-label={cur ? cur.alt : "Screenshot"}
        onClick={(e) => {
          if (e.target === dlg.current) close();
        }}
      >
        {cur ? (
          <figure>
            <Image src={cur.src} alt={cur.alt} width={cur.w} height={cur.h} sizes="94vw" quality={90} />
            <figcaption>
              <span>{cur.caption}</span>
              <span className="gallery-count">
                {at + 1} / {items.length}
              </span>
            </figcaption>
          </figure>
        ) : null}
        <div className="gallery-tools">
          <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous screenshot">
            ←
          </button>
          <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next screenshot">
            →
          </button>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close">
            ✕
          </button>
        </div>
      </dialog>
    </section>
  );
}
