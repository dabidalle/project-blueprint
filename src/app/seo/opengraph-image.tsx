import { chapterAlt, chapterImage, OG_SIZE } from "@/lib/og";

export const alt = chapterAlt("/seo");
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return chapterImage("/seo");
}
