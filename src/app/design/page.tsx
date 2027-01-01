import { SectionPage } from "@/components/blueprint/SectionPage";
import { DesignSystemSection } from "@/components/blueprint/DesignSystemSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/design");

export default function Page() {
  return (
    <SectionPage href="/design">
      <DesignSystemSection />
    </SectionPage>
  );
}
