export type Sector = 'government' | 'private';
export type VerificationStatus =
  | 'officially_verified'
  | 'not_yet_verified'
  | 'user_submitted'
  | 'temporarily_unavailable';

export interface SafeUrlResult {
  valid: boolean;
  normalizedUrl?: string;
  domain?: string;
  httpsAvailable?: boolean;
  error?: string;
}

const PRIVATE_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^169\.254\./,
  /^0\./,
  /^::1$/,
  /^::ffff:(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|169\.254\.)/i,
  /^fc00:/i,
  /^fd[0-9a-f]{2}:/i,
  /^fe80:/i,
];

/**
 * Validates and normalizes an external website URL.
 * Blocks non-HTTP(S) schemes (javascript:, data:, file:) and internal/loopback hosts.
 */
export function validateExternalUrl(rawUrl: string): SafeUrlResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'URL is required' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Invalid URL format. Include https:// or http://' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { valid: false, error: 'Only http:// and https:// URLs are allowed' };
  }

  const rawHostname = parsed.hostname.toLowerCase();
  const hostname = rawHostname.replace(/^\[|\]$/g, '');
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(hostname))
  ) {
    return { valid: false, error: 'Internal or loopback addresses are not permitted' };
  }

  if (!hostname.includes('.') && !hostname.includes(':')) {
    return { valid: false, error: 'URL must contain a valid public domain name' };
  }

  const normalizedDomain = hostname.replace(/^www\./, '');
  const httpsAvailable = parsed.protocol === 'https:';

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    domain: normalizedDomain,
    httpsAvailable,
  };
}

/**
 * Resolves an HTTP Location redirect target relative to the current URL and validates it for SSRF safety.
 */
export function resolveSafeRedirectUrl(
  currentUrl: string,
  locationHeader: string | null
): SafeUrlResult {
  if (!locationHeader || !locationHeader.trim()) {
    return { valid: false, error: 'Missing redirect target' };
  }
  try {
    const resolved = new URL(locationHeader.trim(), currentUrl).toString();
    return validateExternalUrl(resolved);
  } catch {
    return { valid: false, error: 'Invalid redirect URL' };
  }
}

/**
 * Validates a logo path or URL: allows empty string, safe local /assets/... paths, or valid public http(s) URLs.
 */
export function validateLogoUrl(rawUrl: string): { valid: boolean; value: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }
  if (trimmed.startsWith('/assets/')) {
    if (trimmed.includes('..') || trimmed.startsWith('//') || /[\s<>"'`]/.test(trimmed)) {
      return { valid: false, value: '', error: 'Invalid local asset path' };
    }
    return { valid: true, value: trimmed };
  }
  const external = validateExternalUrl(trimmed);
  if (!external.valid || !external.normalizedUrl) {
    return { valid: false, value: '', error: external.error || 'Invalid logo URL' };
  }
  return { valid: true, value: external.normalizedUrl };
}

/**
 * Escapes SQL LIKE/ILIKE wildcards so literal %, _, and \ characters in search queries match literally.
 */
export function escapeLikePattern(input: string): string {
  return input.replace(/[\\%_]/g, '\\$&');
}

/**
 * Escapes XML special characters for safe sitemap output.
 */
export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Ensures a URL rendered into an anchor href cannot execute scripts.
 */
export function getSafeHref(url: string): string {
  const result = validateExternalUrl(url);
  return result.valid && result.normalizedUrl ? result.normalizedUrl : '#';
}

/**
 * Creates a clean URL slug from an English title.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'portal';
}

export function getVerificationBadgeInfo(
  status: VerificationStatus,
  lang: 'en' | 'bn'
): { label: string; tone: 'verified' | 'pending' | 'submitted' | 'unavailable' } {
  switch (status) {
    case 'officially_verified':
      return {
        label: lang === 'bn' ? 'দাপ্তরিকভাবে যাচাইকৃত' : 'Officially Verified',
        tone: 'verified',
      };
    case 'user_submitted':
      return {
        label: lang === 'bn' ? 'ব্যবহারকারী কর্তৃক প্রস্তাবিত' : 'User Submitted',
        tone: 'submitted',
      };
    case 'temporarily_unavailable':
      return {
        label: lang === 'bn' ? 'সাময়িকভাবে অনুপলব্ধ' : 'Temporarily Unavailable',
        tone: 'unavailable',
      };
    case 'not_yet_verified':
    default:
      return {
        label: lang === 'bn' ? 'এখনও যাচাই হয়নি' : 'Not Yet Verified',
        tone: 'pending',
      };
  }
}

export function isOfficialBangladeshDomain(domain: string): boolean {
  const clean = domain.toLowerCase().trim();
  return (
    clean.endsWith('.gov.bd') ||
    clean === 'gov.bd' ||
    clean.endsWith('.org.bd') ||
    clean.endsWith('.ac.bd') ||
    clean.endsWith('.edu.bd') ||
    clean.endsWith('.mil.bd') ||
    clean === 'mygov.bd' ||
    clean.endsWith('.mygov.bd')
  );
}

/**
 * Generates a concise clean text-based display name when a website's original logo image is unavailable.
 */
export function getTextLogoLabel(name: string, domain?: string): string {
  const trimmed = name.trim();
  if (trimmed) {
    const parenMatch = trimmed.match(/\(([^)]{2,12})\)/);
    if (parenMatch) return parenMatch[1];
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 12);
    if (words.slice(0, 2).join(' ').length <= 14) return words.slice(0, 2).join(' ');
    return words[0].slice(0, 12);
  }
  return (domain || 'Site').replace(/^www\./, '').split('.')[0].slice(0, 12);
}

