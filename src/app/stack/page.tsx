import { SectionPage } from "@/components/blueprint/SectionPage";
import { StackSection } from "@/components/sections/StackSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/stack");

export default function Page() {
  return (
    <SectionPage href="/stack">
      <StackSection />
    </SectionPage>
  );
}
