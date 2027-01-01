import { SectionPage } from "@/components/blueprint/SectionPage";
import { ResponsiveSection } from "@/components/sections/ResponsiveSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/responsive");

export default function Page() {
  return (
    <SectionPage href="/responsive">
      <ResponsiveSection />
    </SectionPage>
  );
}
