import fs from "node:fs";
import path from "node:path";
import { HomePageView } from "@/components/blueprint/HomePageView";

export default function HomePage() {
  const md = fs.readFileSync(path.join(process.cwd(), "blueprint.md"), "utf8");
  const mdLines = md.replace(/\n$/, "").split("\n").length;

  return <HomePageView mdLines={mdLines} />;
}
