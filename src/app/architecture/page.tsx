import { SectionPage } from "@/components/blueprint/SectionPage";
import { ArchitectureSection } from "@/components/sections/ArchitectureSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/architecture");

export default function Page() {
  return (
    <SectionPage href="/architecture">
      <ArchitectureSection />
    </SectionPage>
  );
}
