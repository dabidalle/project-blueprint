import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-static";

/** Serves the root blueprint.md so there is only one copy to maintain. */
export function GET() {
  return new Response(fs.readFileSync(path.join(process.cwd(), "blueprint.md"), "utf8"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
