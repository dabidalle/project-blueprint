import { SectionPage } from "@/components/blueprint/SectionPage";
import { PreflightSection } from "@/components/sections/PreflightSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/preflight");

export default function Page() {
  return (
    <SectionPage href="/preflight">
      <PreflightSection />
    </SectionPage>
  );
}
