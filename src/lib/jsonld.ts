/** JSON.stringify safe for embedding in <script type="application/ld+json"> —
 *  escapes "<" so a stray "</script>" in content can't break out. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
