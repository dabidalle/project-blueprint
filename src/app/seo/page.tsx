import { SectionPage } from "@/components/blueprint/SectionPage";
import { SeoSection } from "@/components/sections/SeoSection";
import { sectionMetadata } from "@/lib/section-metadata";

export const metadata = sectionMetadata("/seo");

export default function Page() {
  return (
    <SectionPage href="/seo">
      <SeoSection />
    </SectionPage>
  );
}
