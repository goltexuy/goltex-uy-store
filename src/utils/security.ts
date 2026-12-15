// ./src/utils/security.ts

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * Validates that a redirect target is a safe same-origin relative path.
 * Prevents open redirects via protocol-relative URLs (//evil.com),
 * backslash tricks (/\evil.com), or external/javascript schemes.
 */
export function sanitizeInternalRedirect(target: string | null | undefined): string | null {
  if (!target) return null;
  const trimmed = target.replace(CONTROL_CHARS_RE, '').trim();
  if (!trimmed || !trimmed.startsWith('/')) return null;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return null;

  try {
    const parsed = new URL(trimmed, 'https://goltex.local');
    if (parsed.origin !== 'https://goltex.local') return null;
    if (!parsed.pathname.startsWith('/')) return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/**
 * Validates image URLs before rendering in <img src>.
 * Allows safe relative paths (/...), https:// URLs, and optionally blob: URLs
 * for local file upload previews. Blocks javascript:, data:text/html, svg data URIs, etc.
 */
export function sanitizeImageUrl(
  url: string | null | undefined,
  options: { allowBlob?: boolean } = {}
): string {
  if (!url) return '';
  const trimmed = url.replace(CONTROL_CHARS_RE, '').trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return '';
    return trimmed;
  }

  if (options.allowBlob && trimmed.startsWith('blob:')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Validates CSS hex color values before passing to SVG or style attributes.
 */
export function sanitizeHexColor(color: string | null | undefined, fallback = '#24B3F0'): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

/**
 * Strips ASCII control characters, trims whitespace, and enforces a max length.
 */
export function sanitizeTextInput(value: string, maxLength = 500): string {
  return value.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLength);
}
