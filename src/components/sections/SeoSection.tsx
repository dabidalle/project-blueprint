import { CodePanel } from "@/components/ui/CodePanel";
import { SectionHead } from "@/components/blueprint/SectionHead";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { SECTION8_SEO_TABS } from "@/lib/blueprint-data";

export function SeoSection() {
  return (
    <section className="section" id="section-8">
      <span className="glyph-watermark" aria-hidden="true">
        <SacredGlyph id="tut" />
      </span>
      <SectionHead
        num="Section 08"
        title="SEO, Metadata & Discoverability"
        desc={
          <>
            First-class Next.js App Router metadata, canonical URLs, dynamic OpenGraph cards,
            typed crawl endpoints, and XSS-safe JSON-LD structured data.
          </>
        }
      />

      <div className="seo-grid">
        <article className="seo-card">
          <div className="seo-card-head">
            <span className="seo-card-idx">01 · Metadata</span>
            <span className="seo-card-tag">layout.tsx</span>
          </div>
          <h3 className="seo-card-title">Typed Metadata &amp; Canonical URLs</h3>
          <p className="seo-card-body">
            Export <code className="inline">metadataBase</code> from{" "}
            <code className="inline">NEXT_PUBLIC_SITE_URL</code>, a title{" "}
            <code className="inline">template</code>, explicit{" "}
            <code className="inline">alternates.canonical</code>, and a separate{" "}
            <code className="inline">Viewport</code> export with dark/light{" "}
            <code className="inline">themeColor</code>.
          </p>
        </article>

        <article className="seo-card">
          <div className="seo-card-head">
            <span className="seo-card-idx">02 · Social Cards</span>
            <span className="seo-card-tag">1200×630</span>
          </div>
          <h3 className="seo-card-title">Dynamic OpenGraph &amp; Twitter Cards</h3>
          <p className="seo-card-body">
            Generate sharp social previews via{" "}
            <code className="inline">opengraph-image.tsx</code> and{" "}
            <code className="inline">twitter-image.tsx</code> (
            <code className="inline">summary_large_image</code>) so every shared link renders
            real brand typography.
          </p>
          <div className="seo-route-row">
            <a href="/opengraph-image" target="_blank" rel="noreferrer" className="seo-route-chip">
              /opengraph-image
            </a>
            <a href="/twitter-image" target="_blank" rel="noreferrer" className="seo-route-chip">
              /twitter-image
            </a>
          </div>
        </article>

        <article className="seo-card">
          <div className="seo-card-head">
            <span className="seo-card-idx">03 · Crawl &amp; PWA</span>
            <span className="seo-card-tag">Live Routes</span>
          </div>
          <h3 className="seo-card-title">Crawlability &amp; App Shell</h3>
          <p className="seo-card-body">
            Ship typed crawl routes and icons on every repo, plus{" "}
            <code className="inline">X-Robots-Tag: noindex</code> on preview deployments so
            staging never leaks into search indexes.
          </p>
          <div className="seo-route-row">
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="seo-route-chip">
              /robots.txt
            </a>
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="seo-route-chip">
              /sitemap.xml
            </a>
            <a
              href="/manifest.webmanifest"
              target="_blank"
              rel="noreferrer"
              className="seo-route-chip"
            >
              /manifest.webmanifest
            </a>
          </div>
        </article>

        <article className="seo-card">
          <div className="seo-card-head">
            <span className="seo-card-idx">04 · Structured Data</span>
            <span className="seo-card-tag">JSON-LD</span>
          </div>
          <h3 className="seo-card-title">Semantic HTML &amp; XSS-Safe Schema</h3>
          <p className="seo-card-body">
            Enforce one <code className="inline">&lt;h1&gt;</code> per route, logical heading
            hierarchy, descriptive <code className="inline">alt</code> text, and{" "}
            <code className="inline">application/ld+json</code> escaping{" "}
            <code className="inline">&lt;</code> as <code className="inline">\u003c</code>.
          </p>
        </article>
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <CodePanel title="SEO & Metadata Baseline" tabs={SECTION8_SEO_TABS} />
      </div>
    </section>
  );
}
