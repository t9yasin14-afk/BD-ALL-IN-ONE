import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBootstrapFromSnapshot,
  isJsonResponse,
  isStaticFallbackEligible,
  queryDirectorySnapshot,
  type StaticDirectorySnapshot,
} from './directoryClient';
import { buildCanonicalDirectorySnapshot } from '../db/seed';

const canonical = buildCanonicalDirectorySnapshot() as unknown as StaticDirectorySnapshot;

test('canonical snapshot loads real Bangladesh directory records without placeholders', () => {
  assert.ok(canonical.categories.length >= 13);
  assert.ok(canonical.websites.length >= 60);
  const nid = canonical.websites.find((w) => w.slug === 'nid-service-bangladesh');
  assert.ok(nid);
  assert.equal(nid.url, 'https://services.nidw.gov.bd');
});

test('buildBootstrapFromSnapshot calculates accurate category counts and stats', () => {
  const boot = buildBootstrapFromSnapshot(canonical);
  assert.equal(boot.stats.totalWebsites, canonical.websites.length);
  assert.equal(boot.stats.totalCategories, canonical.categories.length);
  assert.equal(
    boot.stats.governmentWebsites + boot.stats.privateWebsites,
    boot.stats.totalWebsites
  );
  const sumCatCounts = boot.categories.reduce((acc, c) => acc + (c.websiteCount ?? 0), 0);
  assert.equal(sumCatCounts, boot.stats.totalWebsites);
});

test('queryDirectorySnapshot filters by English, Bengali, category, and sector cleanly', () => {
  const nidRes = queryDirectorySnapshot(canonical, { q: 'NID', limit: 18 });
  assert.ok(nidRes.total >= 1);
  assert.ok(nidRes.items.some((w) => w.slug === 'nid-service-bangladesh'));

  const bnPassportRes = queryDirectorySnapshot(canonical, { q: 'পাসপোর্ট', limit: 18 });
  assert.ok(bnPassportRes.total >= 1);
  assert.ok(bnPassportRes.items.some((w) => w.slug === 'bangladesh-epassport'));

  const financePrivate = queryDirectorySnapshot(canonical, {
    category: 'finance',
    sector: 'private',
    limit: 20,
  });
  assert.ok(financePrivate.total >= 1);
  assert.ok(financePrivate.items.every((w) => w.sector === 'private'));
  assert.ok(financePrivate.items.every((w) => w.category?.slug === 'finance'));
});

test('queryDirectorySnapshot returns clean empty result (not error) for genuine empty dataset or unmatched filter', () => {
  const emptySnapshot: StaticDirectorySnapshot = {
    settings: canonical.settings,
    categories: canonical.categories,
    subcategories: canonical.subcategories,
    websites: [],
  };
  const emptyRes = queryDirectorySnapshot(emptySnapshot, { limit: 18 });
  assert.equal(emptyRes.total, 0);
  assert.equal(emptyRes.totalPages, 0);
  assert.deepEqual(emptyRes.items, []);

  const unmatched = queryDirectorySnapshot(canonical, { q: 'nonexistent-query-xyz-999' });
  assert.equal(unmatched.total, 0);
  assert.deepEqual(unmatched.items, []);
});

test('isStaticFallbackEligible triggers on HTML SPA fallback but NEVER masks real JSON 500 errors', () => {
  const htmlSpaFallback = new Response('<!doctype html><html></html>', {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
  assert.equal(isJsonResponse(htmlSpaFallback), false);
  assert.equal(isStaticFallbackEligible(htmlSpaFallback), true);

  const static404 = new Response('Not Found', {
    status: 404,
    headers: { 'content-type': 'text/plain' },
  });
  assert.equal(isStaticFallbackEligible(static404), true);

  const backendDbError500 = new Response(JSON.stringify({ error: 'Failed to load websites' }), {
    status: 500,
    headers: { 'content-type': 'application/json' },
  });
  assert.equal(isJsonResponse(backendDbError500), true);
  assert.equal(isStaticFallbackEligible(backendDbError500), false);

  const backend404Json = new Response(JSON.stringify({ error: 'Website not found' }), {
    status: 404,
    headers: { 'content-type': 'application/json' },
  });
  assert.equal(isStaticFallbackEligible(backend404Json), false);
});
