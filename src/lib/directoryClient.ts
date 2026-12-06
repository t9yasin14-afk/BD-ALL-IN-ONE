import type {
  Category,
  DirectoryStats,
  SiteSettings,
  Subcategory,
  Website,
} from '../types/directory';

export interface StaticDirectorySnapshot {
  settings: SiteSettings;
  categories: Category[];
  subcategories: Subcategory[];
  websites: Website[];
}

export interface BootstrapResponse {
  settings: SiteSettings;
  categories: Category[];
  subcategories: Subcategory[];
  stats: DirectoryStats;
}

export interface WebsitesListQuery {
  q?: string;
  category?: string;
  subcategory?: string;
  sector?: string;
  verifiedOnly?: boolean;
  featured?: boolean;
  division?: string;
  district?: string;
  sort?: string;
  page?: number;
  limit?: number;
  log?: boolean;
}

export interface WebsitesListResponse {
  items: Website[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface WebsiteSuggestion {
  id: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  domain: string;
  sector: string;
  verificationStatus: string;
}

export interface WebsiteDetailResponse {
  website: Website;
  related: Website[];
}

export class DirectoryNotFoundError extends Error {
  constructor(message = 'Website not found') {
    super(message);
    this.name = 'DirectoryNotFoundError';
  }
}

let cachedSnapshotPromise: Promise<StaticDirectorySnapshot> | null = null;
let loggedStaticFallbackNotice = false;

export function getApiBaseUrl(): string {
  const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  const raw = metaEnv?.VITE_API_BASE_URL || '';
  return raw.trim().replace(/\/+$/, '');
}

export function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export function isJsonResponse(res: Pick<Response, 'headers'>): boolean {
  const contentType = res.headers.get('content-type') || '';
  return contentType.toLowerCase().includes('application/json');
}

/**
 * Static hosts (like Cloudflare Pages) serve HTML index.html (200) or 404/405 for /api/*
 * when no Node server is attached. A real backend error (e.g. 500 JSON) must NOT fall back.
 */
export function isStaticFallbackEligible(res: Pick<Response, 'ok' | 'status' | 'headers'>): boolean {
  if (res.status === 404 || res.status === 405 || res.status === 501) {
    return !isJsonResponse(res);
  }
  if (res.ok && !isJsonResponse(res)) {
    return true;
  }
  return false;
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  if (isJsonResponse(res)) {
    try {
      const body = (await res.json()) as { error?: string; message?: string };
      if (body.error) return body.error;
      if (body.message) return body.message;
    } catch {
      // Ignore parse failure
    }
  }
  return `${fallback} (HTTP ${res.status})`;
}

async function loadStaticSnapshot(): Promise<StaticDirectorySnapshot> {
  if (!cachedSnapshotPromise) {
    cachedSnapshotPromise = (async () => {
      const res = await fetch('/data/directory.json');
      if (!res.ok || !isJsonResponse(res)) {
        throw new Error(`Static directory snapshot unavailable (HTTP ${res.status})`);
      }
      const data = (await res.json()) as Partial<StaticDirectorySnapshot>;
      if (!data || !Array.isArray(data.categories) || !Array.isArray(data.websites)) {
        throw new Error('Static directory snapshot format is invalid');
      }
      if (!loggedStaticFallbackNotice) {
        loggedStaticFallbackNotice = true;
        console.info(
          'BD ALL IN ONE: No dynamic /api server detected on this host; serving verified static directory snapshot.'
        );
      }
      return {
        settings: data.settings as SiteSettings,
        categories: data.categories,
        subcategories: Array.isArray(data.subcategories) ? data.subcategories : [],
        websites: data.websites,
      };
    })().catch((err) => {
      cachedSnapshotPromise = null;
      throw err;
    });
  }
  return cachedSnapshotPromise;
}

export function clearStaticSnapshotCacheForTests(): void {
  cachedSnapshotPromise = null;
  loggedStaticFallbackNotice = false;
}

export function buildBootstrapFromSnapshot(snapshot: StaticDirectorySnapshot): BootstrapResponse {
  const activeCategories = snapshot.categories
    .filter((c) => c.isActive !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);

  const activeSubcategories = snapshot.subcategories
    .filter((s) => s.isActive !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);

  const activeWebsites = snapshot.websites.filter((w) => w.isActive !== false);
  const countMap = new Map<number, number>();
  for (const site of activeWebsites) {
    countMap.set(site.categoryId, (countMap.get(site.categoryId) ?? 0) + 1);
  }

  return {
    settings: snapshot.settings,
    categories: activeCategories.map((c) => ({
      ...c,
      websiteCount: countMap.get(c.id) ?? 0,
    })),
    subcategories: activeSubcategories,
    stats: {
      totalWebsites: activeWebsites.length,
      verifiedWebsites: activeWebsites.filter((w) => w.verificationStatus === 'officially_verified')
        .length,
      governmentWebsites: activeWebsites.filter((w) => w.sector === 'government').length,
      privateWebsites: activeWebsites.filter((w) => w.sector === 'private').length,
      totalCategories: activeCategories.length,
    },
  };
}

export function queryDirectorySnapshot(
  snapshot: StaticDirectorySnapshot,
  query: WebsitesListQuery
): WebsitesListResponse {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(120, Math.max(1, query.limit || 24));
  const q = (query.q || '').trim().toLowerCase();
  const categorySlug = (query.category || '').trim();
  const subcategorySlug = (query.subcategory || '').trim();
  const sector = (query.sector || '').trim();
  const division = (query.division || '').trim().toLowerCase();
  const district = (query.district || '').trim().toLowerCase();
  const sort = (query.sort || 'popular').trim();

  const catById = new Map(snapshot.categories.map((c) => [c.id, c]));
  const subById = new Map(snapshot.subcategories.map((s) => [s.id, s]));

  let targetCategoryId: number | null = null;
  if (categorySlug) {
    const found = snapshot.categories.find((c) => c.slug === categorySlug);
    if (!found) {
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
    targetCategoryId = found.id;
  }

  let targetSubcategoryId: number | null = null;
  if (subcategorySlug) {
    const found = snapshot.subcategories.find((s) => s.slug === subcategorySlug);
    if (!found) {
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
    targetSubcategoryId = found.id;
  }

  const matchingCategoryIds = q
    ? new Set(
        snapshot.categories
          .filter(
            (c) =>
              c.nameEn.toLowerCase().includes(q) ||
              c.nameBn.toLowerCase().includes(q)
          )
          .map((c) => c.id)
      )
    : null;

  const filtered = snapshot.websites.filter((w) => {
    if (w.isActive === false) return false;
    if (targetCategoryId !== null && w.categoryId !== targetCategoryId) return false;
    if (targetSubcategoryId !== null && w.subcategoryId !== targetSubcategoryId) return false;
    if ((sector === 'government' || sector === 'private') && w.sector !== sector) return false;
    if (query.verifiedOnly && w.verificationStatus !== 'officially_verified') return false;
    if (query.featured && !w.isFeatured) return false;
    if (division && w.division.toLowerCase() !== division) return false;
    if (district && w.district.toLowerCase() !== district) return false;

    if (q) {
      const catMatch = matchingCategoryIds?.has(w.categoryId) ?? false;
      const textMatch =
        w.nameEn.toLowerCase().includes(q) ||
        w.nameBn.toLowerCase().includes(q) ||
        w.descriptionEn.toLowerCase().includes(q) ||
        w.descriptionBn.toLowerCase().includes(q) ||
        w.organizationEn.toLowerCase().includes(q) ||
        w.organizationBn.toLowerCase().includes(q) ||
        w.domain.toLowerCase().includes(q) ||
        w.keywords.toLowerCase().includes(q);
      if (!catMatch && !textMatch) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'recent') {
      const timeDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return timeDiff !== 0 ? timeDiff : b.id - a.id;
    }
    if (sort === 'alpha') {
      const nameDiff = a.nameEn.localeCompare(b.nameEn);
      return nameDiff !== 0 ? nameDiff : a.id - b.id;
    }
    if (sort === 'alpha_bn') {
      const nameDiff = a.nameBn.localeCompare(b.nameBn);
      return nameDiff !== 0 ? nameDiff : a.id - b.id;
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (b.visitCount !== a.visitCount) return b.visitCount - a.visitCount;
    return a.id - b.id;
  });

  const total = sorted.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const pageItems = sorted.slice(offset, offset + limit).map((w) => ({
    ...w,
    category: catById.get(w.categoryId),
    subcategory: w.subcategoryId ? subById.get(w.subcategoryId) ?? null : null,
  }));

  return {
    items: pageItems,
    total,
    page,
    limit,
    totalPages,
  };
}

export async function fetchBootstrapData(): Promise<BootstrapResponse> {
  const endpoint = apiUrl('/api/bootstrap');
  const res = await fetch(endpoint);

  if (isStaticFallbackEligible(res)) {
    const snapshot = await loadStaticSnapshot();
    return buildBootstrapFromSnapshot(snapshot);
  }

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, 'Failed to load directory configuration'));
  }

  const data = (await res.json()) as BootstrapResponse;
  if (!data || !Array.isArray(data.categories)) {
    throw new Error('Invalid bootstrap payload received from server');
  }
  return data;
}

export async function fetchWebsitesList(
  query: WebsitesListQuery,
  signal?: AbortSignal
): Promise<WebsitesListResponse> {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set('q', query.q.trim());
  if (query.category) params.set('category', query.category);
  if (query.subcategory) params.set('subcategory', query.subcategory);
  if (query.sector) params.set('sector', query.sector);
  if (query.verifiedOnly) params.set('verifiedOnly', 'true');
  if (query.featured) params.set('featured', 'true');
  if (query.division) params.set('division', query.division);
  if (query.district) params.set('district', query.district);
  if (query.sort) params.set('sort', query.sort);
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  const endpoint = apiUrl(`/api/websites?${params.toString()}`);
  const res = await fetch(endpoint, { signal });

  if (isStaticFallbackEligible(res)) {
    const snapshot = await loadStaticSnapshot();
    return queryDirectorySnapshot(snapshot, query);
  }

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, 'Failed to load websites from database'));
  }

  const data = (await res.json()) as Partial<WebsitesListResponse>;
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Invalid websites payload received from server');
  }

  return {
    items: data.items,
    total: typeof data.total === 'number' ? data.total : data.items.length,
    page: typeof data.page === 'number' ? data.page : query.page || 1,
    limit: typeof data.limit === 'number' ? data.limit : query.limit || 24,
    totalPages: typeof data.totalPages === 'number' ? data.totalPages : 0,
  };
}

export async function fetchWebsiteSuggestions(
  query: string,
  signal?: AbortSignal
): Promise<WebsiteSuggestion[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const endpoint = apiUrl(`/api/websites/suggest?q=${encodeURIComponent(trimmed)}`);
  const res = await fetch(endpoint, { signal });

  if (isStaticFallbackEligible(res)) {
    const snapshot = await loadStaticSnapshot();
    const { items } = queryDirectorySnapshot(snapshot, {
      q: trimmed,
      sort: 'popular',
      limit: 8,
    });
    return items.map((w) => ({
      id: w.id,
      slug: w.slug,
      nameEn: w.nameEn,
      nameBn: w.nameBn,
      domain: w.domain,
      sector: w.sector,
      verificationStatus: w.verificationStatus,
    }));
  }

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, 'Failed to fetch suggestions'));
  }

  const data = (await res.json()) as { suggestions?: WebsiteSuggestion[] };
  return Array.isArray(data.suggestions) ? data.suggestions : [];
}

export async function fetchWebsiteDetail(slug: string): Promise<WebsiteDetailResponse> {
  const cleanSlug = slug.trim();
  if (!cleanSlug) {
    throw new DirectoryNotFoundError();
  }

  const endpoint = apiUrl(`/api/websites/${encodeURIComponent(cleanSlug)}`);
  const res = await fetch(endpoint);

  if (res.status === 404 && isJsonResponse(res)) {
    throw new DirectoryNotFoundError();
  }

  if (isStaticFallbackEligible(res)) {
    const snapshot = await loadStaticSnapshot();
    const catById = new Map(snapshot.categories.map((c) => [c.id, c]));
    const subById = new Map(snapshot.subcategories.map((s) => [s.id, s]));
    const found = snapshot.websites.find(
      (w) => w.isActive !== false && w.slug === cleanSlug
    );
    if (!found) {
      throw new DirectoryNotFoundError();
    }
    const website: Website = {
      ...found,
      category: catById.get(found.categoryId),
      subcategory: found.subcategoryId ? subById.get(found.subcategoryId) ?? null : null,
    };
    const related = snapshot.websites
      .filter(
        (w) =>
          w.isActive !== false &&
          w.categoryId === found.categoryId &&
          w.id !== found.id
      )
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, 4)
      .map((w) => ({
        ...w,
        category: catById.get(w.categoryId),
      }));
    return { website, related };
  }

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, 'Failed to load website details'));
  }

  const data = (await res.json()) as WebsiteDetailResponse;
  if (!data?.website) {
    throw new DirectoryNotFoundError();
  }
  return data;
}
