import fs from "node:fs";
import path from "node:path";
import { BlueprintApp } from "@/components/blueprint/BlueprintApp";

export default function HomePage() {
  const mdPath = path.join(process.cwd(), "PROJECT_BLUEPRINT.md");
  const rawBlueprintMd = fs.existsSync(mdPath)
    ? fs.readFileSync(mdPath, "utf8")
    : "# PROJECT_BLUEPRINT.md\n";

  return <BlueprintApp rawBlueprintMd={rawBlueprintMd} />;
}
