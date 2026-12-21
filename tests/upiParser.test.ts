import { describe, it, expect } from 'vitest';
import { parseUpiPayload, isWebUrl, isShortenedUrl } from '../src/engine/upiParser';

describe('UPI and QR Payload Parser (upiParser)', () => {
  describe('parseUpiPayload - Standard UPI URIs', () => {
    it('parses a complete upi://pay URI with all parameters', () => {
      const raw =
        'upi://pay?pa=canteen@testbank&pn=Campus%20Canteen&am=120.00&cu=INR&tn=Lunch%20Combo&mc=5499&tr=TXN12345';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(true);
      expect(parsed.isUrl).toBe(false);
      expect(parsed.isShortenedUrl).toBe(false);
      expect(parsed.pa).toBe('canteen@testbank');
      expect(parsed.pn).toBe('Campus Canteen');
      expect(parsed.am).toBe(120.0);
      expect(parsed.cu).toBe('INR');
      expect(parsed.tn).toBe('Lunch Combo');
      expect(parsed.mc).toBe('5499');
      expect(parsed.tr).toBe('TXN12345');
      expect(parsed.username).toBe('canteen');
      expect(parsed.handle).toBe('testbank');
      expect(parsed.error).toBeUndefined();
    });

    it('handles uppercase UPI scheme (UPI://PAY)', () => {
      const raw = 'UPI://PAY?pa=library@testbank&pn=College%20Library&am=50.00';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(true);
      expect(parsed.pa).toBe('library@testbank');
      expect(parsed.pn).toBe('College Library');
      expect(parsed.username).toBe('library');
      expect(parsed.handle).toBe('testbank');
    });

    it('handles UPI URI with no amount or transaction note', () => {
      const raw = 'upi://pay?pa=bookstore@testbank&pn=Campus%20Bookstore';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(true);
      expect(parsed.pa).toBe('bookstore@testbank');
      expect(parsed.am).toBeUndefined();
      expect(parsed.tn).toBeUndefined();
      expect(parsed.error).toBeUndefined();
    });

    it('flags payee addresses without a valid UPI handle', () => {
      const raw = 'upi://pay?pa=singleword&pn=Student';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(true);
      expect(parsed.username).toBe('singleword');
      expect(parsed.handle).toBeUndefined();
      expect(parsed.validationErrors).toContain('The UPI payment address (pa) is malformed.');
    });

    it('flags missing payee addresses and duplicate critical fields', () => {
      const parsed = parseUpiPayload('upi://pay?pa=shop@testbank&pa=other@testbank');

      expect(parsed.validationErrors).toContain("The 'pa' parameter is duplicated.");
      expect(parseUpiPayload('upi://pay?pn=Shop').validationErrors).toContain(
        'The UPI payment address (pa) is missing.'
      );
    });

    it('flags duplicate supported payment parameters', () => {
      const duplicateParameters = [
        ['pa', 'shop@testbank', 'other@testbank'],
        ['pn', 'Shop', 'Store'],
        ['am', '10', '20'],
        ['cu', 'INR', 'INR'],
        ['tn', 'Books', 'Food'],
        ['mc', '1234', '5678'],
        ['tr', 'first', 'second'],
        ['tid', 'first', 'second'],
        ['url', 'https://first.test', 'https://second.test'],
      ];

      for (const [parameter, first, second] of duplicateParameters) {
        const parsed = parseUpiPayload(
          `upi://pay?pa=shop@testbank&${parameter}=${encodeURIComponent(first)}&${parameter}=${encodeURIComponent(second)}`,
        );
        expect(parsed.validationErrors).toContain(`The '${parameter}' parameter is duplicated.`);
      }
    });

    it('extracts external URLs from supported descriptive and transaction fields', () => {
      const cases = [
        ['pn', 'Campus Shop https://shop.example/pay'],
        ['tn', 'Use http://pay.example/checkout'],
        ['mc', 'www.merchant.example/catalog'],
        ['tr', 'Reference https://track.example/id'],
        ['tid', 'www.transaction.example/id'],
      ];

      for (const [field, value] of cases) {
        const parsed = parseUpiPayload(
          `upi://pay?pa=shop@testbank&${field}=${encodeURIComponent(value)}`,
        );
        expect(parsed.url).toBe(value.match(/https?:\/\/[^\s"'<>]+|www\.[a-z0-9-]+\.[a-z]{2,}[^\s"'<>]*/i)?.[0]);
        expect(parsed.embeddedUrlField).toBe(field);
      }
    });

    it('returns validation errors when raw payloads or fields exceed their limits', () => {
      const oversizedPayload = parseUpiPayload(
        `upi://pay?pa=shop@testbank&tn=${'x'.repeat(4096)}`,
      );
      const oversizedField = parseUpiPayload(
        `upi://pay?pa=shop@testbank&tn=${'x'.repeat(257)}`,
      );
      const oversizedUrl = parseUpiPayload(
        `upi://pay?pa=shop@testbank&url=https://example.test/${'x'.repeat(2048)}`,
      );

      expect(oversizedPayload.validationErrors).toContain(
        'QR payload exceeds the 4096-character limit.',
      );
      expect(oversizedField.validationErrors).toContain(
        "The 'tn' parameter exceeds the 256-character limit.",
      );
      expect(oversizedUrl.validationErrors).toContain(
        "The 'url' parameter exceeds the 2048-character limit.",
      );
    });
  });

  describe('parseUpiPayload - Scheme & Amount Error Handling', () => {
    it('flags upi://collect as an explicit parser error, not a web link', () => {
      const raw = 'upi://collect?pa=scammer@testbank&pn=CollectReq&am=100.00';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(false);
      expect(parsed.isUrl).toBe(false);
      expect(parsed.isShortenedUrl).toBe(false);
      expect(parsed.error).toBeDefined();
      expect(parsed.error).toContain('collect');
    });

    it('flags negative amount as an explicit parser error', () => {
      const raw = 'upi://pay?pa=canteen@testbank&am=-50.00';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(true);
      expect(parsed.am).toBeUndefined();
      expect(parsed.error).toBeDefined();
      expect(parsed.error).toContain('negative');
    });

    it('flags non-numeric invalid amount string as an explicit parser error', () => {
      const raw = 'upi://pay?pa=canteen@testbank&am=invalid_num';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(true);
      expect(parsed.am).toBeUndefined();
      expect(parsed.error).toBeDefined();
      expect(parsed.error).toContain('Invalid or negative');
    });

    it('rejects zero, excessive precision, and unsupported currencies', () => {
      const parsed = parseUpiPayload(
        'upi://pay?pa=shop@testbank&am=0.00&cu=USD'
      );
      const excessivePrecision = parseUpiPayload(
        'upi://pay?pa=shop@testbank&am=10.001'
      );

      expect(parsed.error).toContain('positive number');
      expect(parsed.validationErrors).toContain(
        "Unsupported currency 'USD'. Only INR is supported."
      );
      expect(excessivePrecision.error).toContain('positive number');
      expect(parseUpiPayload('upi://pay?pa=shop@testbank&cu=').validationErrors).toContain(
        "Unsupported currency ''. Only INR is supported."
      );
    });

    it('flags malformed and suspicious embedded URLs', () => {
      const malformed = parseUpiPayload(
        'upi://pay?pa=shop@testbank&url=javascript%3Aalert(1)'
      );
      expect(malformed.validationErrors).toContain(
        'The embedded URL must use HTTPS and include a hostname.'
      );

      const shortened = parseUpiPayload(
        'upi://pay?pa=shop@testbank&url=https%3A%2F%2Fbit.ly%2Fpay'
      );
      expect(shortened.validationErrors).toContain(
        'The embedded URL uses a link-shortening service.'
      );
    });

    it('flags unsupported UPI schemes as explicit errors', () => {
      const raw = 'upi://mandate?pa=canteen@testbank';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(false);
      expect(parsed.error).toBeDefined();
    });
  });

  describe('parseUpiPayload - Web Links & Shortened URLs', () => {
    it('identifies standard HTTPS URLs as non-UPI web links', () => {
      const raw = 'https://testbank-portal.test/exam-dues';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(false);
      expect(parsed.isUrl).toBe(true);
      expect(parsed.isShortenedUrl).toBe(false);
      expect(parsed.pa).toBeUndefined();
    });

    it('detects shortened URLs from bit.ly or tinyurl', () => {
      const bitly = 'https://bit.ly/student-fee-discount';
      const parsedBitly = parseUpiPayload(bitly);

      expect(parsedBitly.isUpi).toBe(false);
      expect(parsedBitly.isUrl).toBe(true);
      expect(parsedBitly.isShortenedUrl).toBe(true);

      const tiny = 'https://tinyurl.com/campus-pass';
      const parsedTiny = parseUpiPayload(tiny);
      expect(parsedTiny.isShortenedUrl).toBe(true);
    });

    it('handles arbitrary non-URL text', () => {
      const raw = 'Random text inside a QR code';
      const parsed = parseUpiPayload(raw);

      expect(parsed.isUpi).toBe(false);
      expect(parsed.isUrl).toBe(false);
      expect(parsed.isShortenedUrl).toBe(false);
    });
  });

  describe('Edge cases and helpers', () => {
    it('returns an error on empty or whitespace strings', () => {
      const empty = parseUpiPayload('');
      expect(empty.isUpi).toBe(false);
      expect(empty.error).toBeDefined();

      const spaces = parseUpiPayload('   ');
      expect(spaces.isUpi).toBe(false);
      expect(spaces.error).toBeDefined();
    });

    it('validates isWebUrl and isShortenedUrl helper functions', () => {
      expect(isWebUrl('http://example.test')).toBe(true);
      expect(isWebUrl('https://example.test')).toBe(true);
      expect(isWebUrl('www.example.test')).toBe(true);
      expect(isWebUrl('upi://pay?pa=abc@testbank')).toBe(false);
      expect(isWebUrl('upi://collect?pa=abc@testbank')).toBe(false);
      expect(isWebUrl('just some text')).toBe(false);

      expect(isShortenedUrl('https://t.co/abc')).toBe(true);
      expect(isShortenedUrl('https://is.gd/xyz')).toBe(true);
      expect(isShortenedUrl('https://testbank.org/fees')).toBe(false);
    });
  });
});
