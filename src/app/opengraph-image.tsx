import { ImageResponse } from "next/og";

export const alt = "Blueprint.md — One blueprint. Every new repository.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const TTF_USER_AGENT =
  "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const params = new URLSearchParams({
    family: `${family}:wght@${weight}`,
    text,
  });
  const cssRes = await fetch(`https://fonts.googleapis.com/css2?${params.toString()}`, {
    headers: { "User-Agent": TTF_USER_AGENT },
  });
  if (!cssRes.ok) {
    throw new Error(`Failed to fetch Google Font CSS for ${family} ${weight}`);
  }
  const css = await cssRes.text();
  const match = css.match(/src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype)'\)/);
  if (!match?.[1]) {
    throw new Error(`Could not resolve font file URL for ${family} ${weight}`);
  }
  const fontRes = await fetch(match[1]);
  if (!fontRes.ok) {
    throw new Error(`Failed to fetch font binary for ${family} ${weight}`);
  }
  return fontRes.arrayBuffer();
}

export default async function OpenGraphImage() {
  const brandTitle = "Blueprint";
  const brandExt = ".md";
  const lineOne = "One blueprint.";
  const lineTwo = "Every new repository.";
  const subtitle = "Architecture, tokens, typography, and UI primitives for every new build.";

  const [sansBold, sansMedium, sansRegular, jetbrainsMonoMedium] =
    await Promise.all([
      loadGoogleFont("Google Sans Flex", 700, `${brandTitle}${lineOne}`),
      loadGoogleFont("Google Sans Flex", 500, lineTwo),
      loadGoogleFont("Google Sans Flex", 400, subtitle),
      loadGoogleFont("JetBrains Mono", 500, brandExt),
    ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#000000",
          backgroundImage: [
            "radial-gradient(ellipse 72% 58% at 18% 12%, rgba(255, 255, 255, 0.085), transparent 68%)",
            "radial-gradient(ellipse 52% 48% at 88% 90%, rgba(255, 255, 255, 0.04), transparent 65%)",
          ].join(", "),
          padding: "76px 88px 80px",
          fontFamily: "Google Sans Flex",
        }}
      >
        {/* Wordmark */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "2px",
          }}
        >
          <span
            style={{
              fontFamily: "Google Sans Flex",
              fontWeight: 700,
              fontSize: "34px",
              letterSpacing: "-0.03em",
              color: "#fafafa",
            }}
          >
            {brandTitle}
          </span>
          <span
            style={{
              fontFamily: "JetBrains Mono",
              fontWeight: 500,
              fontSize: "23px",
              letterSpacing: "-0.02em",
              color: "#71717a",
            }}
          >
            {brandExt}
          </span>
        </div>

        {/* Focal Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            marginLeft: "-4px",
          }}
        >
          <span
            style={{
              fontFamily: "Google Sans Flex",
              fontWeight: 700,
              fontSize: "88px",
              lineHeight: 1.02,
              letterSpacing: "-0.045em",
              color: "#ffffff",
            }}
          >
            {lineOne}
          </span>
          <span
            style={{
              fontFamily: "Google Sans Flex",
              fontWeight: 500,
              fontSize: "88px",
              lineHeight: 1.04,
              letterSpacing: "-0.042em",
              color: "#71717a",
            }}
          >
            {lineTwo}
          </span>
        </div>

        {/* Clean Descriptor */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "Google Sans Flex",
              fontWeight: 400,
              fontSize: "25px",
              lineHeight: 1.35,
              letterSpacing: "-0.015em",
              color: "#8e8e93",
            }}
          >
            {subtitle}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Google Sans Flex",
          data: sansBold,
          weight: 700,
          style: "normal",
        },
        {
          name: "Google Sans Flex",
          data: sansMedium,
          weight: 500,
          style: "normal",
        },
        {
          name: "Google Sans Flex",
          data: sansRegular,
          weight: 400,
          style: "normal",
        },
        {
          name: "JetBrains Mono",
          data: jetbrainsMonoMedium,
          weight: 500,
          style: "normal",
        },
      ],
    }
  );
}
