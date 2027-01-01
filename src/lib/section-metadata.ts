import type { Metadata } from "next";
import { NAV_SECTIONS } from "@/lib/blueprint-data";
import { SITE_NAME } from "@/lib/site";

/** The preview image comes from the opengraph-image file next to each page. */
export function sectionMetadata(href: string): Metadata {
  const section = NAV_SECTIONS.find((s) => s.href === href);
  if (!section) return {};
  const title = `${section.title} — ${SITE_NAME}`;
  const description = section.subtitle;
  return {
    title: section.title,
    description,
    alternates: { canonical: href },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: href,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
