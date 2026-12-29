import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Blueprint.md — One blueprint. Every new repository.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const fontsDir = path.join(process.cwd(), "public", "fonts");
  const [lineSeedHeavy, jetbrainsMono] = await Promise.all([
    readFile(path.join(fontsDir, "LINESeedSans_W_He.ttf")),
    readFile(path.join(fontsDir, "JetBrainsMono-SemiBold.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#000000",
          backgroundImage:
            "radial-gradient(ellipse 72% 52% at 50% 0%, rgba(255, 255, 255, 0.055), transparent 72%)",
          padding: "40px",
          fontFamily: "LINE Seed Sans",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRadius: "24px",
            border: "1px solid #1a1a1e",
            padding: "58px 68px",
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
                fontFamily: "LINE Seed Sans",
                fontWeight: 900,
                fontSize: "30px",
                letterSpacing: "-0.04em",
                color: "#fafafa",
              }}
            >
              Blueprint
            </span>
            <span
              style={{
                fontFamily: "JetBrains Mono",
                fontWeight: 600,
                fontSize: "21px",
                letterSpacing: "-0.02em",
                color: "#8e8e93",
              }}
            >
              .md
            </span>
          </div>

          {/* Focal Statement */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginLeft: "-4px",
            }}
          >
            <span
              style={{
                fontFamily: "LINE Seed Sans",
                fontWeight: 900,
                fontSize: "84px",
                lineHeight: 0.98,
                letterSpacing: "-0.048em",
                color: "#fafafa",
              }}
            >
              One blueprint.
            </span>
            <span
              style={{
                fontFamily: "LINE Seed Sans",
                fontWeight: 900,
                fontSize: "84px",
                lineHeight: 1.02,
                letterSpacing: "-0.048em",
                color: "#71717a",
              }}
            >
              Every new repository.
            </span>
          </div>

          {/* Minimal Monochrome Swatch Signature */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              paddingTop: "24px",
              borderTop: "1px solid #18181b",
            }}
          >
            {["#000000", "#141414", "#71717a", "#fafafa"].map((hex) => (
              <div
                key={hex}
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "6px",
                  padding: "3px",
                  border: "1px solid #27272a",
                  backgroundColor: "#0a0a0a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "3px",
                    backgroundColor: hex,
                    border: hex === "#000000" ? "1px solid #27272a" : "none",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "LINE Seed Sans",
          data: lineSeedHeavy,
          weight: 900,
          style: "normal",
        },
        {
          name: "JetBrains Mono",
          data: jetbrainsMono,
          weight: 600,
          style: "normal",
        },
      ],
    }
  );
}
