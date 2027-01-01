import { Letters } from "@/components/ui/Letters";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

/**
 * A chapter's name inside a SectionLink. On click it lifts off and lands as the new page's title,
 * so it must be spelled exactly like the chapter. Give the link an aria-label: the name is split
 * into letters, which some screen readers spell out.
 */
export function ChapterWord({ href }: { href: string }) {
  const title = NAV_SECTIONS.find((section) => section.href === href)?.title;
  if (!title) return null;
  return (
    <span data-word>
      <Letters text={title} />
    </span>
  );
}
