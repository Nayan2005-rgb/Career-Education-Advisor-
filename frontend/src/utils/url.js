/**
 * Validate and normalize external HTTP/HTTPS URLs before rendering in <a href>.
 * Returns null for unsafe protocols (e.g. javascript:, data:, vbscript:) or invalid URLs.
 */
export function getSafeHref(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
