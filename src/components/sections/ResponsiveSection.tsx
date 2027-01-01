import { OverflowCheck } from "@/components/sections/OverflowCheck";
import { CodePanel } from "@/components/ui/CodePanel";
import { SectionHead } from "@/components/blueprint/SectionHead";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { RESPONSIVE_TABS } from "@/lib/blueprint-data";

export function ResponsiveSection() {
  return (
    <section className="section" id="section-5">
      <span className="glyph-watermark" aria-hidden="true">
        <SacredGlyph id="maat" strokeWidth={1.25} />
      </span>
      <SectionHead
        num="Section 05"
        title="Responsive Design & Viewport Standards"
        desc={
          <>
            Mobile-first rules ensuring every page works seamlessly from{" "}
            <code className="inline">360px</code> phones through{" "}
            <code className="inline">1536px+</code> monitors—with fluid{" "}
            <code className="inline">clamp()</code> type, safe-area insets, dynamic{" "}
            <code className="inline">dvh</code>, and logical RTL mirroring.
          </>
        }
      />

      <h3 className="subsection-title">1. Breakpoints (Mobile-First Tailwind v4)</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Token</th>
              <th>Min-Width</th>
              <th>Target Devices</th>
              <th>Layout Behavior</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Token">(base)</td>
              <td data-label="Min-Width">
                <code className="inline">360px–639px</code>
              </td>
              <td data-label="Target Devices">Mobile portrait</td>
              <td data-label="Layout Behavior">
                1 column, <code className="inline">px-4</code>, compact nav, stacked card
                tables, bottom sheets
              </td>
            </tr>
            <tr>
              <td data-label="Token">
                <code className="inline">sm</code>
              </td>
              <td data-label="Min-Width">
                <code className="inline">&gt;= 640px</code>
              </td>
              <td data-label="Target Devices">Large / landscape phones</td>
              <td data-label="Layout Behavior">
                2-column compact grids, relaxed gaps, wider inline controls
              </td>
            </tr>
            <tr>
              <td data-label="Token">
                <code className="inline">md</code>
              </td>
              <td data-label="Min-Width">
                <code className="inline">&gt;= 768px</code>
              </td>
              <td data-label="Target Devices">Tablet portrait</td>
              <td data-label="Layout Behavior">
                <code className="inline">md:px-6</code>, 2-column splits, full horizontal tables
                return
              </td>
            </tr>
            <tr>
              <td data-label="Token">
                <code className="inline">lg</code>
              </td>
              <td data-label="Min-Width">
                <code className="inline">&gt;= 1024px</code>
              </td>
              <td data-label="Target Devices">Small laptops</td>
              <td data-label="Layout Behavior">
                <code className="inline">lg:px-8</code>, 3-col / 12-col desktop grids, full nav
                links visible
              </td>
            </tr>
            <tr>
              <td data-label="Token">
                <code className="inline">xl</code>
              </td>
              <td data-label="Min-Width">
                <code className="inline">&gt;= 1280px</code>
              </td>
              <td data-label="Target Devices">Standard desktop</td>
              <td data-label="Layout Behavior">
                <code className="inline">max-w-7xl</code> container reaches full width with
                balanced margins
              </td>
            </tr>
            <tr>
              <td data-label="Token">
                <code className="inline">2xl</code>
              </td>
              <td data-label="Min-Width">
                <code className="inline">&gt;= 1536px</code>
              </td>
              <td data-label="Target Devices">Wide monitors</td>
              <td data-label="Layout Behavior">
                Centered canvas; never stretch prose beyond{" "}
                <code className="inline">max-w-[65ch]</code>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 className="subsection-title">2. Fluid Typography &amp; Hardening Rules</h3>
      <div className="bento-grid bento-grid-3">
        <article className="card">
          <h3 className="card-title">Touch Targets &gt;= 44×44px</h3>
          <p className="card-text">
            Every button, icon toggle, close button, and mobile nav link meets{" "}
            <code className="inline">min-h-11 min-w-11</code> with{" "}
            <code className="inline">touch-action: manipulation</code> and zero tap flash.
          </p>
        </article>
        <article className="card">
          <h3 className="card-title">16px Inputs &amp; dvh Shells</h3>
          <p className="card-text">
            Force <code className="inline">font-size: 16px</code> on mobile inputs to stop iOS
            Safari auto-zoom. Use <code className="inline">min-h-dvh</code> /{" "}
            <code className="inline">h-dvh</code> instead of{" "}
            <code className="inline">100vh</code>.
          </p>
        </article>
        <article className="card">
          <h3 className="card-title">Safe Areas &amp; Overflow Clip</h3>
          <p className="card-text">
            Use <code className="inline">overflow-x-clip</code> (keeps sticky intact),{" "}
            <code className="inline">env(safe-area-inset-*)</code> for notched screens, and
            logical <code className="inline">ps-</code>/<code className="inline">pe-</code>/
            <code className="inline">ms-</code>/<code className="inline">me-</code> for RTL.
          </p>
        </article>
      </div>

      <CodePanel tabs={RESPONSIVE_TABS} />

      <h3 className="subsection-title">3. Responsive QA Checklist &amp; Live Overflow Test</h3>
      <OverflowCheck />
    </section>
  );
}
