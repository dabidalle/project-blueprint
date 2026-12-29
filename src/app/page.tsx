import fs from "node:fs";
import path from "node:path";
import { BlueprintApp } from "@/components/blueprint/BlueprintApp";

export default function HomePage() {
  const mdPath = path.join(process.cwd(), "blueprint.md");
  const rawBlueprintMd = fs.existsSync(mdPath)
    ? fs.readFileSync(mdPath, "utf8")
    : "# blueprint.md\n";

  return <BlueprintApp rawBlueprintMd={rawBlueprintMd} />;
}
