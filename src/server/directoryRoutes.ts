import { Router } from 'express';
import { and, asc, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.ts';
import {
  categories,
  contactMessages,
  searchLogs,
  siteSettings,
  subcategories,
  websiteVisits,
  websites,
} from '../db/schema.ts';
import { DEFAULT_SITE_SETTINGS, ensureSeeded } from '../db/seed.ts';
import { AuthRequest, optionalAuth, rateLimit } from '../middleware/auth.ts';
import { escapeLikePattern, escapeXml } from '../utils/directory.ts';

export const directoryRouter = Router();

directoryRouter.get('/api/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();

    const [catRows, subRows, settingRows, totalRes, verifiedRes, govRes, privateRes] =
      await Promise.all([
        db
          .select()
          .from(categories)
          .where(eq(categories.isActive, true))
          .orderBy(asc(categories.sortOrder), asc(categories.id)),
        db
          .select()
          .from(subcategories)
          .where(eq(subcategories.isActive, true))
          .orderBy(asc(subcategories.sortOrder), asc(subcategories.id)),
        db.select().from(siteSettings),
        db.select({ value: count() }).from(websites).where(eq(websites.isActive, true)),
        db
          .select({ value: count() })
          .from(websites)
          .where(and(eq(websites.isActive, true), eq(websites.verificationStatus, 'officially_verified'))),
        db
          .select({ value: count() })
          .from(websites)
          .where(and(eq(websites.isActive, true), eq(websites.sector, 'government'))),
        db
          .select({ value: count() })
          .from(websites)
          .where(and(eq(websites.isActive, true), eq(websites.sector, 'private'))),
      ]);

    const settings: Record<string, unknown> = { ...DEFAULT_SITE_SETTINGS };
    for (const row of settingRows) {
      settings[row.key] = row.value;
    }

    // Count active websites per category
    const catCounts = await db
      .select({
        categoryId: websites.categoryId,
        count: count(),
      })
      .from(websites)
      .where(eq(websites.isActive, true))
      .groupBy(websites.categoryId);

    const countMap = new Map(catCounts.map((c) => [c.categoryId, Number(c.count)]));

    res.json({
      settings,
      categories: catRows.map((c) => ({
        ...c,
        websiteCount: countMap.get(c.id) ?? 0,
      })),
      subcategories: subRows,
      stats: {
        totalWebsites: Number(totalRes[0]?.value ?? 0),
        verifiedWebsites: Number(verifiedRes[0]?.value ?? 0),
        governmentWebsites: Number(govRes[0]?.value ?? 0),
        privateWebsites: Number(privateRes[0]?.value ?? 0),
        totalCategories: catRows.length,
      },
    });
  } catch (error) {
    console.error('Bootstrap failed:', error);
    res.status(500).json({ error: 'Failed to load directory data' });
  }
});

directoryRouter.get('/api/websites/suggest', async (req, res) => {
  try {
    await ensureSeeded();
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q || q.length < 1) {
      return res.json({ suggestions: [] });
    }

    const pattern = `%${escapeLikePattern(q)}%`;
    const rows = await db
      .select({
        id: websites.id,
        slug: websites.slug,
        nameEn: websites.nameEn,
        nameBn: websites.nameBn,
        domain: websites.domain,
        sector: websites.sector,
        verificationStatus: websites.verificationStatus,
      })
      .from(websites)
      .where(
        and(
          eq(websites.isActive, true),
          or(
            ilike(websites.nameEn, pattern),
            ilike(websites.nameBn, pattern),
            ilike(websites.domain, pattern),
            ilike(websites.organizationEn, pattern),
            ilike(websites.organizationBn, pattern),
            ilike(websites.keywords, pattern)
          )
        )
      )
      .orderBy(desc(websites.isFeatured), desc(websites.visitCount), asc(websites.nameEn))
      .limit(8);

    res.json({ suggestions: rows });
  } catch (error) {
    console.error('Suggest query failed:', error);
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
});

directoryRouter.get('/api/websites', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();

    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const subcategorySlug =
      typeof req.query.subcategory === 'string' ? req.query.subcategory.trim() : '';
    const sector = typeof req.query.sector === 'string' ? req.query.sector.trim() : '';
    const verification =
      typeof req.query.verification === 'string' ? req.query.verification.trim() : '';
    const verifiedOnly = req.query.verifiedOnly === 'true';
    const featuredOnly = req.query.featured === 'true';
    const division = typeof req.query.division === 'string' ? req.query.division.trim() : '';
    const district = typeof req.query.district === 'string' ? req.query.district.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'popular';
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = Math.min(
      120,
      Math.max(1, Number.parseInt(String(req.query.limit ?? '24'), 10) || 24)
    );
    const offset = (page - 1) * limit;

    const conditions = [eq(websites.isActive, true)];

    if (categorySlug) {
      const cat = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);
      if (cat[0]) {
        conditions.push(eq(websites.categoryId, cat[0].id));
      } else {
        return res.json({ items: [], total: 0, page, limit, totalPages: 0 });
      }
    }

    if (subcategorySlug) {
      const sub = await db
        .select({ id: subcategories.id })
        .from(subcategories)
        .where(eq(subcategories.slug, subcategorySlug))
        .limit(1);
      if (sub[0]) {
        conditions.push(eq(websites.subcategoryId, sub[0].id));
      } else {
        return res.json({ items: [], total: 0, page, limit, totalPages: 0 });
      }
    }

    if (sector === 'government' || sector === 'private') {
      conditions.push(eq(websites.sector, sector));
    }

    if (verifiedOnly) {
      conditions.push(eq(websites.verificationStatus, 'officially_verified'));
    } else if (
      verification === 'officially_verified' ||
      verification === 'not_yet_verified' ||
      verification === 'user_submitted' ||
      verification === 'temporarily_unavailable'
    ) {
      conditions.push(eq(websites.verificationStatus, verification));
    }

    if (featuredOnly) {
      conditions.push(eq(websites.isFeatured, true));
    }

    if (division) {
      conditions.push(ilike(websites.division, division));
    }

    if (district) {
      conditions.push(ilike(websites.district, district));
    }

    if (q) {
      const pattern = `%${escapeLikePattern(q)}%`;
      const matchingCats = await db
        .select({ id: categories.id })
        .from(categories)
        .where(or(ilike(categories.nameEn, pattern), ilike(categories.nameBn, pattern)));
      const catIds = matchingCats.map((c) => c.id);

      const searchPredicates = [
        ilike(websites.nameEn, pattern),
        ilike(websites.nameBn, pattern),
        ilike(websites.descriptionEn, pattern),
        ilike(websites.descriptionBn, pattern),
        ilike(websites.organizationEn, pattern),
        ilike(websites.organizationBn, pattern),
        ilike(websites.domain, pattern),
        ilike(websites.keywords, pattern),
      ];
      if (catIds.length > 0) {
        for (const cid of catIds) {
          searchPredicates.push(eq(websites.categoryId, cid));
        }
      }
      const combinedSearch = or(...searchPredicates);
      if (combinedSearch) {
        conditions.push(combinedSearch);
      }
    }

    const whereClause = and(...conditions);

    let orderClause = [desc(websites.isFeatured), desc(websites.visitCount), asc(websites.id)];
    if (sort === 'recent') {
      orderClause = [desc(websites.createdAt), desc(websites.id)];
    } else if (sort === 'alpha') {
      orderClause = [asc(websites.nameEn), asc(websites.id)];
    } else if (sort === 'alpha_bn') {
      orderClause = [asc(websites.nameBn), asc(websites.id)];
    }

    const [{ value: totalCount }] = await db
      .select({ value: count() })
      .from(websites)
      .where(whereClause);

    const rows = await db
      .select({
        website: websites,
        category: categories,
        subcategory: subcategories,
      })
      .from(websites)
      .innerJoin(categories, eq(websites.categoryId, categories.id))
      .leftJoin(subcategories, eq(websites.subcategoryId, subcategories.id))
      .where(whereClause)
      .orderBy(...orderClause)
      .limit(limit)
      .offset(offset);

    if (q && req.query.log === 'true') {
      await db
        .insert(searchLogs)
        .values({
          userId: req.authUser?.id ?? null,
          query: q.slice(0, 200),
          resultsCount: Number(totalCount),
          filters: { category: categorySlug, sector, verifiedOnly, sort },
        })
        .catch(() => {});
    }

    res.json({
      items: rows.map((r) => ({
        ...r.website,
        category: r.category,
        subcategory: r.subcategory,
      })),
      total: Number(totalCount),
      page,
      limit,
      totalPages: Math.ceil(Number(totalCount) / limit),
    });
  } catch (error) {
    console.error('Websites query failed:', error);
    res.status(500).json({ error: 'Failed to load websites' });
  }
});

directoryRouter.get('/api/websites/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const { slug } = req.params;

    const rows = await db
      .select({
        website: websites,
        category: categories,
        subcategory: subcategories,
      })
      .from(websites)
      .innerJoin(categories, eq(websites.categoryId, categories.id))
      .leftJoin(subcategories, eq(websites.subcategoryId, subcategories.id))
      .where(and(eq(websites.slug, slug), eq(websites.isActive, true)))
      .limit(1);

    if (!rows[0]) {
      return res.status(404).json({ error: 'Website not found' });
    }

    const item = rows[0];
    const relatedRows = await db
      .select({
        website: websites,
        category: categories,
      })
      .from(websites)
      .innerJoin(categories, eq(websites.categoryId, categories.id))
      .where(
        and(
          eq(websites.categoryId, item.website.categoryId),
          eq(websites.isActive, true),
          sql`${websites.id} != ${item.website.id}`
        )
      )
      .orderBy(desc(websites.visitCount))
      .limit(4);

    res.json({
      website: {
        ...item.website,
        category: item.category,
        subcategory: item.subcategory,
      },
      related: relatedRows.map((r) => ({ ...r.website, category: r.category })),
    });
  } catch (error) {
    console.error('Website detail failed:', error);
    res.status(500).json({ error: 'Failed to load website details' });
  }
});

directoryRouter.post(
  '/api/websites/:id/visit',
  rateLimit(60, 60_000),
  optionalAuth,
  async (req: AuthRequest, res) => {
    try {
      const websiteId = Number.parseInt(req.params.id, 10);
      if (!Number.isFinite(websiteId) || websiteId <= 0) {
        return res.status(400).json({ error: 'Invalid website id' });
      }

      const [updated] = await db
        .update(websites)
        .set({ visitCount: sql`${websites.visitCount} + 1` })
        .where(and(eq(websites.id, websiteId), eq(websites.isActive, true)))
        .returning({ id: websites.id, visitCount: websites.visitCount });

      if (!updated) {
        return res.status(404).json({ error: 'Website not found' });
      }

      await db.insert(websiteVisits).values({
        websiteId: updated.id,
        userId: req.authUser?.id ?? null,
      });

      res.json({ visitCount: updated.visitCount });
    } catch (error) {
      console.error('Visit log failed:', error);
      res.status(500).json({ error: 'Failed to record visit' });
    }
  }
);

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(3000),
});

directoryRouter.post('/api/contact', rateLimit(10, 60_000), async (req, res) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid name, email, subject, and message.' });
    }
    const [saved] = await db
      .insert(contactMessages)
      .values(parsed.data)
      .returning({ id: contactMessages.id, createdAt: contactMessages.createdAt });

    res.status(201).json({ message: 'Inquiry recorded', id: saved.id });
  } catch (error) {
    console.error('Contact message failed:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

directoryRouter.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`
  );
});

directoryRouter.get('/sitemap.xml', async (req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');

    const [catRows, siteRows] = await Promise.all([
      db.select({ slug: categories.slug }).from(categories).where(eq(categories.isActive, true)),
      db
        .select({ slug: websites.slug, updatedAt: websites.updatedAt })
        .from(websites)
        .where(eq(websites.isActive, true)),
    ]);

    const staticPaths = [
      '/',
      '/websites',
      '/government',
      '/private',
      '/categories',
      '/popular',
      '/recent',
      '/districts',
      '/search',
      '/about',
      '/contact',
      '/privacy',
      '/terms',
    ];

    const urls = [
      ...staticPaths.map((p) => `<url><loc>${escapeXml(baseUrl + p)}</loc><changefreq>daily</changefreq></url>`),
      ...catRows.map(
        (c) => `<url><loc>${escapeXml(`${baseUrl}/categories/${c.slug}`)}</loc><changefreq>weekly</changefreq></url>`
      ),
      ...siteRows.map(
        (w) =>
          `<url><loc>${escapeXml(`${baseUrl}/websites/${w.slug}`)}</loc><lastmod>${new Date(w.updatedAt).toISOString()}</lastmod><changefreq>weekly</changefreq></url>`
      ),
    ];

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
          '\n'
        )}\n</urlset>`
      );
  } catch (error) {
    console.error('Sitemap failed:', error);
    res.status(500).send('Error generating sitemap');
  }
});
