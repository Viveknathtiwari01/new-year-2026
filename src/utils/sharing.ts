import { BRAND } from '../data/experienceConfig';

export const MAX_RECIPIENT_NAME_LENGTH = 40;

/**
 * Safely sanitizes a recipient name from URL params or user input.
 * Preserves Unicode letters/marks, spaces, hyphens, apostrophes, and periods.
 */
export function sanitizeRecipientName(raw: string | null | undefined): string {
  if (!raw) return '';
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>`"'\\{}[\]|^~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_RECIPIENT_NAME_LENGTH);
  return cleaned;
}

export function buildPersonalizedUrl(recipientName?: string): string {
  const url = new URL(window.location.href);
  url.hash = '';
  const clean = sanitizeRecipientName(recipientName);
  if (clean) {
    url.searchParams.set('name', clean);
  } else {
    url.searchParams.delete('name');
  }
  return url.toString();
}

export function buildShareText(recipientName?: string): string {
  const clean = sanitizeRecipientName(recipientName);
  if (clean) {
    return `Happy New Year 2027, ${clean}! Some wishes deserve more than just a message. — ${BRAND.creator}`;
  }
  return BRAND.shareMessage;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getWhatsAppShareUrl(shareUrl: string, recipientName?: string): string {
  const message = `${buildShareText(recipientName)}\n\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function canUseNativeShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}
