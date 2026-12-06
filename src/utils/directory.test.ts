import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeLikePattern,
  escapeXml,
  getSafeHref,
  getTextLogoLabel,
  getVerificationBadgeInfo,
  isOfficialBangladeshDomain,
  resolveSafeRedirectUrl,
  slugify,
  validateExternalUrl,
  validateLogoUrl,
} from './directory';

test('validateExternalUrl accepts valid https and http Bangladesh portals', () => {
  const httpsRes = validateExternalUrl('https://www.epassport.gov.bd/');
  assert.equal(httpsRes.valid, true);
  assert.equal(httpsRes.domain, 'epassport.gov.bd');
  assert.equal(httpsRes.httpsAvailable, true);

  const httpRes = validateExternalUrl('http://www.educationboardresults.gov.bd');
  assert.equal(httpRes.valid, true);
  assert.equal(httpRes.domain, 'educationboardresults.gov.bd');
  assert.equal(httpRes.httpsAvailable, false);
});

test('validateExternalUrl blocks javascript:, data:, and internal SSRF hosts including IPv6', () => {
  assert.equal(validateExternalUrl('javascript:alert(1)').valid, false);
  assert.equal(validateExternalUrl('data:text/html,<h1>x</h1>').valid, false);
  assert.equal(validateExternalUrl('http://localhost:3000').valid, false);
  assert.equal(validateExternalUrl('http://127.0.0.1/admin').valid, false);
  assert.equal(validateExternalUrl('http://[::1]:3000/admin').valid, false);
  assert.equal(validateExternalUrl('http://[fe80::1]/').valid, false);
  assert.equal(validateExternalUrl('http://169.254.169.254/latest/meta-data').valid, false);
  assert.equal(validateExternalUrl('http://192.168.1.1').valid, false);
});

test('validateLogoUrl allows safe local assets, public http(s) URLs, and empty string only', () => {
  assert.equal(validateLogoUrl('').valid, true);
  assert.equal(validateLogoUrl('/assets/logos/bkash.svg').valid, true);
  assert.equal(validateLogoUrl('/assets/logos/../secret').valid, false);
  assert.equal(validateLogoUrl('//evil.com/logo.png').valid, false);
  assert.equal(validateLogoUrl('javascript:alert(1)').valid, false);
  assert.equal(validateLogoUrl('https://bangladesh.gov.bd/logo.png').valid, true);
});

test('escapeLikePattern and escapeXml sanitize special characters', () => {
  assert.equal(escapeLikePattern('100%_test\\x'), '100\\%\\_test\\\\x');
  assert.equal(escapeXml('a&b<c>"d\''), 'a&amp;b&lt;c&gt;&quot;d&apos;');
});

test('getSafeHref returns # for unsafe URLs', () => {
  assert.equal(getSafeHref('javascript:void(0)'), '#');
  assert.equal(getSafeHref('https://bangladesh.gov.bd'), 'https://bangladesh.gov.bd/');
});

test('slugify formats clean URL slugs', () => {
  assert.equal(slugify('Bangladesh e-Passport Portal!'), 'bangladesh-e-passport-portal');
  assert.equal(slugify('   BRTA Service   Portal  '), 'brta-service-portal');
});

test('getVerificationBadgeInfo returns localized labels', () => {
  assert.equal(getVerificationBadgeInfo('officially_verified', 'en').label, 'Officially Verified');
  assert.equal(getVerificationBadgeInfo('officially_verified', 'bn').label, 'দাপ্তরিকভাবে যাচাইকৃত');
  assert.equal(getVerificationBadgeInfo('user_submitted', 'en').tone, 'submitted');
  assert.equal(getVerificationBadgeInfo('temporarily_unavailable', 'bn').tone, 'unavailable');
});

test('isOfficialBangladeshDomain detects official Bangladesh TLDs', () => {
  assert.equal(isOfficialBangladeshDomain('services.nidw.gov.bd'), true);
  assert.equal(isOfficialBangladeshDomain('du.ac.bd'), true);
  assert.equal(isOfficialBangladeshDomain('bb.org.bd'), true);
  assert.equal(isOfficialBangladeshDomain('bdjobs.com'), false);
});

test('getTextLogoLabel creates concise clean text fallback without symbols', () => {
  assert.equal(getTextLogoLabel('Bangladesh National Portal', 'bangladesh.gov.bd'), 'Bangladesh');
  assert.equal(getTextLogoLabel('Bangabandhu Sheikh Mujib Medical University (BSMMU)'), 'BSMMU');
  assert.equal(getTextLogoLabel('Rokomari.com'), 'Rokomari.com');
  assert.equal(getTextLogoLabel('Chaldal'), 'Chaldal');
});

test('resolveSafeRedirectUrl validates HTTP redirects against SSRF targets', () => {
  const safeRelative = resolveSafeRedirectUrl('https://bangladesh.gov.bd/home', '/services');
  assert.equal(safeRelative.valid, true);
  assert.equal(safeRelative.normalizedUrl, 'https://bangladesh.gov.bd/services');

  assert.equal(
    resolveSafeRedirectUrl('https://example.com', 'http://169.254.169.254/latest/meta-data').valid,
    false
  );
  assert.equal(
    resolveSafeRedirectUrl('https://example.com', 'http://127.0.0.1:3000/api/admin').valid,
    false
  );
  assert.equal(
    resolveSafeRedirectUrl('https://example.com', 'file:///etc/passwd').valid,
    false
  );
});
