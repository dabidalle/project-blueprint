import { SectionHead } from "@/components/blueprint/SectionHead";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { FileTreePanel } from "@/components/ui/FileTreePanel";
import { FOLDER_TREE, NAMING_ROWS } from "@/lib/blueprint-data";

export function ArchitectureSection() {
  return (
    <section className="section" id="section-3">
      <span className="glyph-watermark glyph-watermark-wide" aria-hidden="true">
        <SacredGlyph id="pyramids" />
      </span>
      <SectionHead
        num="Section 03"
        title="Standard Folder Architecture"
        desc={
          <>
            Clean <code className="inline">src/</code> App Router layout with strict server/client
            separation and predictable naming rules.
          </>
        }
      />

      <FileTreePanel
        title="Next.js App Router Template (src/)"
        rawTree={FOLDER_TREE}
        copyLabel="Copy Tree"
      />

      <h3 className="subsection-title">Naming Conventions</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Artifact</th>
              <th>Convention</th>
              <th>Example</th>
            </tr>
          </thead>
          <tbody>
            {NAMING_ROWS.map((row) => (
              <tr key={row.artifact}>
                <td data-label="Artifact">{row.artifact}</td>
                <td data-label="Convention">{row.convention}</td>
                <td data-label="Example">
                  <code className="inline">{row.example}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
