import { SectionPage } from "@/components/blueprint/SectionPage";
import { CodeApiSection } from "@/components/sections/CodeApiSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/code");

export default function Page() {
  return (
    <SectionPage href="/code">
      <CodeApiSection />
    </SectionPage>
  );
}
