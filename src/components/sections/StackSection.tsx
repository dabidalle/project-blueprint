import { SectionHead } from "@/components/blueprint/SectionHead";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { CancelIcon } from "@/components/ui/Icons";
import { BACKEND_MATRIX_ROWS, EXCLUSIONS, FRONTEND_STACK_ROWS } from "@/lib/blueprint-data";

export function StackSection() {
  return (
    <section className="section" id="section-2">
      <span className="glyph-watermark" aria-hidden="true">
        <SacredGlyph id="obelisk" />
      </span>
      <SectionHead
        num="Section 02"
        title="Core Tech Stack & When to Use What"
        desc={
          <>
            Always install the latest stable version of every package using{" "}
            <code className="inline">pnpm add &lt;pkg&gt;@latest</code>. Zero stale hardcoded
            versions.
          </>
        }
      />

      <h3 className="subsection-title">Frontend Stack (Default for Every Web App)</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Layer</th>
              <th>Standard Choice</th>
              <th>Install Policy</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {FRONTEND_STACK_ROWS.map((row) => (
              <tr key={row.layer}>
                <td data-label="Layer">{row.layer}</td>
                <td data-label="Standard Choice">
                  <code className="inline">{row.choice}</code>
                </td>
                <td data-label="Install Policy">{row.policy}</td>
                <td data-label="Notes">{row.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="subsection-title">Backend &amp; Data Layer Decision Matrix</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Project Type</th>
              <th>Stack</th>
              <th>Key Packages (@latest)</th>
            </tr>
          </thead>
          <tbody>
            {BACKEND_MATRIX_ROWS.map((row) => (
              <tr key={row.type}>
                <td data-label="Project Type">{row.type}</td>
                <td data-label="Stack">{row.stack}</td>
                <td data-label="Key Packages">
                  <code className="inline">{row.packages}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="subsection-title">
        Explicit Exclusions (Do NOT Use Unless Explicitly Requested)
      </h3>
      <div className="bento-grid bento-grid-2">
        {EXCLUSIONS.map((item) => (
          <div key={item.title} className="exclusion-card">
            <span className="exclusion-icon" aria-hidden="true">
              <CancelIcon className="hi-xs" />
            </span>
            <div className="exclusion-body">
              <strong>{item.title}</strong>
              <span>{item.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
