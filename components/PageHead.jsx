import Link from "next/link";
import Marker from "./Marker";
import Sfx from "./Sfx";
import Chibi from "./Chibi";

// The title card on every inner page: the title with the hand-drawn
// highlighter (it draws itself in on load), an optional comic burst beside
// it, the little cartoon me acting out the page (me = Chibi props), and an
// optional "← back" link above. A long title only gets the
// highlighter on its last word, so it can still wrap on a phone.
export default function PageHead({ title, lede, sfx, back, meta, me, children }) {
  const words = title.split(" ");
  // 16 characters is what fits on one line at phone width ("Canopy by
  // Omnifern", 18, ran off a 390 px screen as one highlighted run).
  const short = title.length <= 16 || words.length === 1;
  return (
    <header className={`wrap narrow page-head cartoon-head${sfx ? " has-sfx" : ""}${me ? " has-me" : ""}`}>
      {me ? <Chibi className="ph-chibi" {...me} /> : null}
      {back ? (
        <Link href={back.href} className="back">
          ← {back.label}
        </Link>
      ) : null}
      <h1 className="ph-title">
        {short ? (
          <Marker>{title}</Marker>
        ) : (
          <>
            {words.slice(0, -1).join(" ")} <Marker>{words[words.length - 1]}</Marker>
          </>
        )}
        {sfx ? <Sfx delay="0.55s" {...sfx} /> : null}
      </h1>
      {meta ? <p className="meta">{meta}</p> : null}
      {lede ? <p className="lede">{lede}</p> : null}
      {children}
    </header>
  );
}
