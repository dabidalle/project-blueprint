/** The id that matches this error in the server logs. The message itself stays private. */
export function ErrorReference({ error }: { error: unknown }) {
  const digest = error instanceof Error && "digest" in error ? error.digest : null;
  if (typeof digest !== "string") return null;
  return (
    <p className="unfinished-reference">
      Reference <span className="select-text">{digest}</span>
    </p>
  );
}
