export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://blueprint-psi-murex.vercel.app");

export const SITE_NAME = "Blueprint.md";
export const SITE_TITLE = "Blueprint.md";
export const SITE_DESCRIPTION = "One blueprint. Every new repository.";
