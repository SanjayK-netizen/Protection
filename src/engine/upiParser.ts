/**
 * QRShield UPI and QR Payload Parser
 * Parses NPCI UPI URI specifications (upi://pay?...) and detects non-UPI web links / shortened URLs.
 */

import type { ParsedUpiPayload } from './types';

export type { ParsedUpiPayload } from './types';

const MAX_RAW_PAYLOAD_LENGTH = 4096;
const MAX_FIELD_LENGTH = 256;
const MAX_URL_LENGTH = 2048;
const DUPLICATE_CHECK_PARAMETERS = ['pa', 'pn', 'am', 'cu', 'tn', 'mc', 'tr', 'tid', 'url'];
const EMBEDDED_URL_FIELDS = ['pn', 'tn', 'mc', 'tr', 'tid'] as const;
const EMBEDDED_URL_PATTERN = /https?:\/\/[^\s"'<>]+|www\.[a-z0-9-]+\.[a-z]{2,}[^\s"'<>]*/i;

const SHORTENED_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'is.gd',
  'buff.ly',
  'ow.ly',
  'cutt.ly',
  'goo.gl',
  'rebrand.ly',
  'tiny.cc',
  'v.gd',
  'shorte.st',
]);

/**
 * Checks if a string is a standard web URL (http/https or www.).
 */
export function isWebUrl(text: string): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^www\.[a-z0-9-]+\.[a-z]{2,}/i.test(trimmed)) return true;
  return false;
}

/**
 * Checks if a URL points to a known link shortener service.
 */
export function isShortenedUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    let hostname = '';
    if (/^https?:\/\//i.test(url)) {
      hostname = new URL(url).hostname.toLowerCase();
    } else {
      const match = url.trim().match(/^([a-z0-9-]+\.[a-z]{2,})/i);
      if (match) hostname = match[1].toLowerCase();
    }
    hostname = hostname.replace(/^www\./, '');
    return SHORTENED_DOMAINS.has(hostname);
  } catch {
    return false;
  }
}

function validateEmbeddedUrl(value: string): string | undefined {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || !parsed.hostname) {
      return 'The embedded URL must use HTTPS and include a hostname.';
    }
    if (parsed.username || parsed.password) {
      return 'The embedded URL contains credentials.';
    }
    if (isShortenedUrl(value)) {
      return 'The embedded URL uses a link-shortening service.';
    }
  } catch {
    return 'The embedded URL is malformed.';
  }
  return undefined;
}

function findEmbeddedUrl(
  params: URLSearchParams,
): { field: string; url: string } | undefined {
  for (const field of EMBEDDED_URL_FIELDS) {
    const match = params.get(field)?.match(EMBEDDED_URL_PATTERN);
    if (match) return { field, url: match[0] };
  }
  return undefined;
}

/**
 * Parses raw text extracted from a QR code. Never throws on malformed input.
 */
export function parseUpiPayload(raw: string): ParsedUpiPayload {
  if (!raw || typeof raw !== 'string' || !raw.trim()) {
    return {
      raw: raw || '',
      isUpi: false,
      isUrl: false,
      isShortenedUrl: false,
      error: 'Empty or blank QR payload.',
    };
  }

  const trimmed = raw.trim();
  if (raw.length > MAX_RAW_PAYLOAD_LENGTH) {
    const isUpiPay = /^upi:\/\/pay(?:\?|$)/i.test(trimmed);
    const limitError = `QR payload exceeds the ${MAX_RAW_PAYLOAD_LENGTH}-character limit.`;
    return {
      raw,
      isUpi: isUpiPay,
      isUrl: false,
      isShortenedUrl: false,
      ...(isUpiPay
        ? { validationErrors: [limitError] }
        : { error: limitError }),
    };
  }

  // 1. Explicitly check for upi://collect or other non-pay UPI schemes
  if (/^upi:\/\/collect/i.test(trimmed)) {
    return {
      raw,
      isUpi: false,
      isUrl: false,
      isShortenedUrl: false,
      error: "UPI collect requests ('upi://collect') are not supported. QR codes should only initiate pay requests.",
    };
  }

  if (/^upi:\/\//i.test(trimmed) && !/^upi:\/\/pay(?:\?|$)/i.test(trimmed)) {
    return {
      raw,
      isUpi: false,
      isUrl: false,
      isShortenedUrl: false,
      error: "Unsupported UPI scheme. Only 'upi://pay' payment payloads are supported.",
    };
  }

  // 2. Check if it's a UPI payment URI
  if (/^upi:\/\/pay(?:\?|$)/i.test(trimmed)) {
    try {
      const qIndex = trimmed.indexOf('?');
      if (qIndex === -1) {
        return {
          raw,
          isUpi: true,
          isUrl: false,
          isShortenedUrl: false,
          error: 'UPI payload is missing parameters.',
        };
      }

      const queryString = trimmed.slice(qIndex + 1);
      const params = new URLSearchParams(queryString);

      const pa = params.get('pa') ?? undefined;
      const pn = params.get('pn') ?? undefined;
      const amRaw = params.get('am') ?? undefined;
      const cu = params.get('cu') ?? undefined;
      const tn = params.get('tn') ?? undefined;
      const mc = params.get('mc') ?? undefined;
      const tr = params.get('tr') ?? undefined;
      const tid = params.get('tid') ?? undefined;
      const explicitUrl = params.get('url') ?? undefined;
      const extractedUrl = findEmbeddedUrl(params);
      const url = explicitUrl ?? extractedUrl?.url;
      const embeddedUrlField = explicitUrl !== undefined ? 'url' : extractedUrl?.field;
      const validationErrors: string[] = [];

      for (const parameter of DUPLICATE_CHECK_PARAMETERS) {
        if (params.getAll(parameter).length > 1) {
          validationErrors.push(`The '${parameter}' parameter is duplicated.`);
        }
      }

      params.forEach((value, parameter) => {
        const maxLength = parameter === 'url' ? MAX_URL_LENGTH : MAX_FIELD_LENGTH;
        if (value.length > maxLength) {
          validationErrors.push(
            `The '${parameter}' parameter exceeds the ${maxLength}-character limit.`,
          );
        }
      });

      if (!pa?.trim()) {
        validationErrors.push('The UPI payment address (pa) is missing.');
      } else if (
        !/^[A-Za-z0-9][A-Za-z0-9._-]*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*$/.test(pa)
      ) {
        validationErrors.push('The UPI payment address (pa) is malformed.');
      }

      if (params.has('cu') && cu?.toUpperCase() !== 'INR') {
        validationErrors.push(`Unsupported currency '${cu}'. Only INR is supported.`);
      }

      if (url) {
        const urlError = validateEmbeddedUrl(url);
        if (urlError) validationErrors.push(urlError);
      }

      let am: number | undefined = undefined;
      let amError: string | undefined = undefined;

      if (amRaw !== undefined) {
        const trimmedAm = amRaw.trim();
        const parsedAm = Number(trimmedAm);
        if (
          !/^\d+(?:\.\d{1,2})?$/.test(trimmedAm) ||
          isNaN(parsedAm) ||
          parsedAm <= 0 ||
          !isFinite(parsedAm)
        ) {
          amError = `Invalid or negative transaction amount ('${amRaw}'). Amount must be a positive number.`;
        } else {
          am = parsedAm;
        }
      }

      let username: string | undefined = undefined;
      let handle: string | undefined = undefined;

      if (pa) {
        const atIndex = pa.indexOf('@');
        if (atIndex !== -1) {
          username = pa.slice(0, atIndex).toLowerCase();
          handle = pa.slice(atIndex + 1).toLowerCase();
        } else {
          username = pa.toLowerCase();
        }
      }

      return {
        raw,
        isUpi: true,
        isUrl: false,
        isShortenedUrl: false,
        pa,
        pn,
        am,
        cu,
        tn,
        mc,
        tr,
        tid,
        url,
        embeddedUrlField,
        username,
        handle,
        error: amError,
        validationErrors: validationErrors.length > 0 ? validationErrors : undefined,
      };
    } catch (err) {
      return {
        raw,
        isUpi: true,
        isUrl: false,
        isShortenedUrl: false,
        error: err instanceof Error ? err.message : 'Failed to parse UPI payload parameters.',
      };
    }
  }

  // 3. Check if it's an external web URL or shortened URL
  const isUrl = isWebUrl(trimmed);
  const shortened = isUrl ? isShortenedUrl(trimmed) : false;

  return {
    raw,
    isUpi: false,
    isUrl,
    isShortenedUrl: shortened,
  };
}
