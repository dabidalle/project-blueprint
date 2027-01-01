import { ImageResponse } from "next/og";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

/**
 * Social preview images: the page caught halfway through drawing itself, like the home
 * entrance. Words are sketched as outlines and a pen inks them in from the left.
 * Nothing important sits near the bottom edge, where X prints the link title.
 */

export const OG_SIZE = { width: 1200, height: 630 };

const SANS = "Google Sans Flex";
const MONO = "JetBrains Mono";

/* The light crimson theme from globals.css */
const PAPER = "#faf9f6";
const INK = "#09090b";
const TEXT = "#4e5666";
const MUTED = "#71717a";
const GUIDE = "#cfc9be";
const CRIMSON = "#dc2626";

const MARGIN = 72;
const TAGLINE = "Architecture, tokens, typography and UI for every new build.";

/* Google Fonts serves TrueType, which ImageResponse needs, only to old browsers. */
const TTF_USER_AGENT =
  "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

const GLYPHS = [
  ...new Set(
    [
      "Blueprint.md One blueprint. Every new repository. 0123456789 /",
      TAGLINE,
      ...NAV_SECTIONS.flatMap((section) => [section.title, section.subtitle]),
    ].join("")
  ),
].join("");

async function loadGoogleFont(family: string, weight: number) {
  const params = new URLSearchParams({ family: `${family}:wght@${weight}`, text: GLYPHS });
  const css = await fetch(`https://fonts.googleapis.com/css2?${params}`, {
    headers: { "User-Agent": TTF_USER_AGENT },
  });
  if (!css.ok) throw new Error(`Failed to fetch Google Font CSS for ${family} ${weight}`);
  const url = (await css.text()).match(
    /src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype)'\)/
  )?.[1];
  if (!url) throw new Error(`Could not resolve font file URL for ${family} ${weight}`);
  const font = await fetch(url);
  if (!font.ok) throw new Error(`Failed to fetch font binary for ${family} ${weight}`);
  return font.arrayBuffer();
}

async function render(image: React.ReactElement) {
  const [bold, regular, mono] = await Promise.all([
    loadGoogleFont(SANS, 700),
    loadGoogleFont(SANS, 400),
    loadGoogleFont(MONO, 600),
  ]);
  return new ImageResponse(image, {
    ...OG_SIZE,
    fonts: [
      { name: SANS, data: bold, weight: 700, style: "normal" },
      { name: SANS, data: regular, weight: 400, style: "normal" },
      { name: MONO, data: mono, weight: 600, style: "normal" },
    ],
  });
}

/* Google Sans metrics, as a share of the font size with a line height of 1 */
const CAP_TOP = 0.135;
const BASELINE = 0.838;

/** One line of display type, ruled at cap height and baseline, and inked up to `inked` (0 to 1). */
function DrawnLine({
  text,
  size,
  inked = 1,
  children,
}: {
  text: string;
  size: number;
  inked?: number;
  children?: React.ReactNode;
}) {
  const type = {
    display: "flex",
    fontSize: size,
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "-0.045em",
    whiteSpace: "nowrap",
  } as const;
  const rule = {
    position: "absolute",
    left: -MARGIN,
    width: OG_SIZE.width,
    height: 1,
    backgroundColor: GUIDE,
  } as const;
  /* Two windows side by side onto the same word: ink on the left, sketch on the right */
  const view = {
    display: "flex",
    position: "absolute",
    top: 0,
    height: size * 1.3,
    overflow: "hidden",
  } as const;
  const at = `${inked * 100}%`;

  return (
    <div style={{ display: "flex", position: "relative", height: size }}>
      <div style={{ ...rule, top: size * CAP_TOP }} />
      <div style={{ ...rule, top: size * BASELINE }} />
      <div style={{ display: "flex", position: "relative", marginLeft: size * -0.045 }}>
        {inked === 1 ? (
          <div style={type}>{children ?? text}</div>
        ) : (
          <div style={{ display: "flex", position: "relative" }}>
            {/* Sets the width; the padding leaves room for the last letter's outline */}
            <div style={{ ...type, color: "transparent", paddingRight: size * 0.08 }}>{text}</div>
            <div style={{ ...view, left: at, width: `${(1 - inked) * 100}%` }}>
              <div
                style={{
                  ...type,
                  position: "absolute",
                  left: `${(-inked / (1 - inked)) * 100}%`,
                  color: PAPER,
                  WebkitTextStroke: `${Math.max(4, size * 0.022)}px ${MUTED}`,
                }}
              >
                {text}
              </div>
            </div>
            <div style={{ ...view, left: 0, width: at }}>
              <div style={type}>{text}</div>
            </div>
            <div
              style={{
                position: "absolute",
                top: size * (CAP_TOP - 0.17),
                left: at,
                width: 6,
                height: size * (BASELINE - CAP_TOP + 0.34),
                backgroundColor: CRIMSON,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Sheet({ chapter, children }: { chapter?: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        padding: `60px ${MARGIN}px 0`,
        backgroundColor: PAPER,
        color: INK,
        fontFamily: SANS,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: MARGIN,
          width: 1,
          height: OG_SIZE.height,
          backgroundColor: GUIDE,
        }}
      />
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline" }}>
          <span style={{ fontSize: 38, fontWeight: 700, letterSpacing: "-0.03em" }}>Blueprint</span>
          <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 27, color: CRIMSON, marginBottom: 2 }}>.md</span>
        </div>
        {chapter && (
          <div style={{ display: "flex", fontFamily: MONO, fontWeight: 600, fontSize: 27, color: MUTED }}>
            <span style={{ color: CRIMSON }}>{chapter}</span>
            <span style={{ marginLeft: 12 }}>
              / {String(NAV_SECTIONS.length).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

const caption = {
  fontSize: 32,
  letterSpacing: "-0.015em",
  color: TEXT,
} as const;

/** The blueprint is finished; the repository made from it is still being drawn. */
export function homeImage() {
  return render(
    <Sheet>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 64 }}>
        <DrawnLine text="One blueprint." size={165}>
          One blueprint<span style={{ color: CRIMSON }}>.</span>
        </DrawnLine>
        <div style={{ display: "flex", marginTop: 22 }}>
          <DrawnLine text="Every new repository." size={109.5} inked={0.535} />
        </div>
      </div>
      <div style={{ ...caption, marginTop: 40 }}>{TAGLINE}</div>
    </Sheet>
  );
}

export function chapterAlt(href: string) {
  const section = NAV_SECTIONS.find((s) => s.href === href);
  return section ? `${section.title} — ${section.subtitle}` : "Blueprint.md";
}

/** Sizes at which each name runs from margin to margin, or as tall as the sheet allows. */
const NAME_SIZE: Record<string, number> = {
  "/mindset": 290,
  "/stack": 312,
  "/architecture": 188,
  "/design": 312,
  "/responsive": 208,
  "/code": 220,
  "/preflight": 247,
  "/seo": 147,
};

/** A chapter's name. The further into the blueprint it is, the more of it is inked. */
export function chapterImage(href: string) {
  const index = NAV_SECTIONS.findIndex((s) => s.href === href);
  const section = NAV_SECTIONS[index];
  if (!section) return homeImage();
  const size = NAME_SIZE[href] ?? Math.min(290, Math.round(1950 / section.title.length));
  const inked = 0.34 + (index / (NAV_SECTIONS.length - 1)) * 0.54;
  return render(
    <Sheet chapter={section.num}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          height: 384,
          marginTop: 12,
        }}
      >
        <DrawnLine text={section.title} size={size} inked={inked} />
        <div style={{ ...caption, marginTop: size * 0.12 + 22 }}>{section.subtitle}</div>
      </div>
    </Sheet>
  );
}
