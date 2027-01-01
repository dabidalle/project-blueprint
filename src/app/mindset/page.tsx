import { SectionPage } from "@/components/blueprint/SectionPage";
import { MindsetSection } from "@/components/sections/MindsetSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/mindset");

export default function Page() {
  return (
    <SectionPage href="/mindset">
      <MindsetSection />
    </SectionPage>
  );
}
