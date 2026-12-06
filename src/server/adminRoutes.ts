import { Router } from 'express';
import { and, asc, count, desc, eq, gte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.ts';
import {
  adminAuditLogs,
  categories,
  profiles,
  searchLogs,
  siteSettings,
  subcategories,
  submissions,
  userRoles,
  websiteVisits,
  websites,
} from '../db/schema.ts';
import { ensureSeeded } from '../db/seed.ts';
import { AuthRequest, requireAdmin } from '../middleware/auth.ts';
import {
  resolveSafeRedirectUrl,
  slugify,
  validateExternalUrl,
  validateLogoUrl,
} from '../utils/directory.ts';

export const adminRouter = Router();

async function logAdminAction(
  adminUserId: number,
  action: string,
  targetType: string,
  targetId: string | number,
  details: Record<string, unknown> = {}
) {
  await db.insert(adminAuditLogs).values({
    adminUserId,
    action,
    targetType,
    targetId: String(targetId),
    details,
  });
}

adminRouter.get('/api/admin/stats', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalSites,
      verifiedSites,
      pendingSubs,
      totalCats,
      totalUsers,
      totalVisits,
      visits7d,
      recentLogs,
      topQueries,
    ] = await Promise.all([
      db.select({ value: count() }).from(websites),
      db
        .select({ value: count() })
        .from(websites)
        .where(eq(websites.verificationStatus, 'officially_verified')),
      db
        .select({ value: count() })
        .from(submissions)
        .where(eq(submissions.status, 'pending')),
      db.select({ value: count() }).from(categories),
      db.select({ value: count() }).from(profiles),
      db.select({ value: count() }).from(websiteVisits),
      db
        .select({ value: count() })
        .from(websiteVisits)
        .where(gte(websiteVisits.visitedAt, sevenDaysAgo)),
      db
        .select({
          log: adminAuditLogs,
          adminEmail: profiles.email,
        })
        .from(adminAuditLogs)
        .leftJoin(profiles, eq(adminAuditLogs.adminUserId, profiles.id))
        .orderBy(desc(adminAuditLogs.createdAt))
        .limit(15),
      db
        .select({
          query: searchLogs.query,
          searches: count(),
        })
        .from(searchLogs)
        .groupBy(searchLogs.query)
        .orderBy(desc(count()))
        .limit(8),
    ]);

    res.json({
      stats: {
        totalWebsites: Number(totalSites[0]?.value ?? 0),
        verifiedWebsites: Number(verifiedSites[0]?.value ?? 0),
        pendingSubmissions: Number(pendingSubs[0]?.value ?? 0),
        totalCategories: Number(totalCats[0]?.value ?? 0),
        totalUsers: Number(totalUsers[0]?.value ?? 0),
        totalVisits: Number(totalVisits[0]?.value ?? 0),
        visitsLast7Days: Number(visits7d[0]?.value ?? 0),
      },
      recentAuditLogs: recentLogs.map((r) => ({ ...r.log, adminEmail: r.adminEmail })),
      topSearchQueries: topQueries.map((q) => ({ query: q.query, searches: Number(q.searches) })),
    });
  } catch (error) {
    console.error('Admin stats failed:', error);
    res.status(500).json({ error: 'Failed to load admin statistics' });
  }
});

// Websites CRUD
adminRouter.get('/api/admin/websites', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select({
        website: websites,
        category: categories,
      })
      .from(websites)
      .innerJoin(categories, eq(websites.categoryId, categories.id))
      .orderBy(desc(websites.updatedAt), desc(websites.id));

    res.json({
      items: rows.map((r) => ({ ...r.website, category: r.category })),
    });
  } catch (error) {
    console.error('Admin websites failed:', error);
    res.status(500).json({ error: 'Failed to load websites' });
  }
});

const websiteInputSchema = z.object({
  nameEn: z.string().trim().min(2).max(160),
  nameBn: z.string().trim().min(1).max(160),
  url: z.string().trim().min(8).max(400),
  descriptionEn: z.string().trim().min(10).max(1200),
  descriptionBn: z.string().trim().min(5).max(1200),
  organizationEn: z.string().trim().min(2).max(200),
  organizationBn: z.string().trim().min(1).max(200),
  logoUrl: z.string().trim().max(400).optional().default(''),
  categoryId: z.number().int().positive(),
  subcategoryId: z.number().int().positive().nullable().optional(),
  sector: z.enum(['government', 'private']),
  verificationStatus: z.enum([
    'officially_verified',
    'not_yet_verified',
    'user_submitted',
    'temporarily_unavailable',
  ]),
  officialSourceRef: z.string().trim().max(300).optional().default(''),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  division: z.string().trim().max(80).optional().default(''),
  district: z.string().trim().max(80).optional().default(''),
  upazila: z.string().trim().max(80).optional().default(''),
  keywords: z.string().trim().max(400).optional().default(''),
});

adminRouter.post('/api/admin/websites', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = websiteInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid website fields' });
    }
    const urlCheck = validateExternalUrl(parsed.data.url);
    if (!urlCheck.valid || !urlCheck.normalizedUrl || !urlCheck.domain) {
      return res.status(400).json({ error: urlCheck.error || 'Invalid URL' });
    }
    const logoCheck = validateLogoUrl(parsed.data.logoUrl);
    if (!logoCheck.valid) {
      return res.status(400).json({ error: logoCheck.error || 'Invalid logo URL' });
    }

    const catExists = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, parsed.data.categoryId))
      .limit(1);
    if (!catExists[0]) {
      return res.status(400).json({ error: 'Selected category does not exist' });
    }

    const baseSlug = slugify(parsed.data.nameEn);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const [created] = await db
      .insert(websites)
      .values({
        ...parsed.data,
        logoUrl: logoCheck.value,
        slug: uniqueSlug,
        url: urlCheck.normalizedUrl,
        domain: urlCheck.domain,
        httpsAvailable: Boolean(urlCheck.httpsAvailable),
        subcategoryId: parsed.data.subcategoryId ?? null,
        lastVerifiedAt:
          parsed.data.verificationStatus === 'officially_verified' ? new Date() : null,
        createdBy: req.authUser!.id,
      })
      .returning();

    await logAdminAction(req.authUser!.id, 'CREATE_WEBSITE', 'website', created.id, {
      nameEn: created.nameEn,
      url: created.url,
    });

    res.status(201).json({ website: created });
  } catch (error) {
    console.error('Admin create website failed:', error);
    res.status(500).json({ error: 'Failed to create website (URL may already exist)' });
  }
});

const websitePatchSchema = websiteInputSchema.partial();

adminRouter.patch('/api/admin/websites/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid website id' });
    }

    const parsed = websitePatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid update payload' });
    }

    const updates: Record<string, unknown> = {
      ...parsed.data,
      updatedAt: new Date(),
    };

    if (parsed.data.url) {
      const urlCheck = validateExternalUrl(parsed.data.url);
      if (!urlCheck.valid || !urlCheck.normalizedUrl || !urlCheck.domain) {
        return res.status(400).json({ error: urlCheck.error || 'Invalid URL' });
      }
      updates.url = urlCheck.normalizedUrl;
      updates.domain = urlCheck.domain;
      updates.httpsAvailable = Boolean(urlCheck.httpsAvailable);
    }

    if (parsed.data.logoUrl !== undefined) {
      const logoCheck = validateLogoUrl(parsed.data.logoUrl);
      if (!logoCheck.valid) {
        return res.status(400).json({ error: logoCheck.error || 'Invalid logo URL' });
      }
      updates.logoUrl = logoCheck.value;
    }

    if (parsed.data.categoryId !== undefined) {
      const catExists = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, parsed.data.categoryId))
        .limit(1);
      if (!catExists[0]) {
        return res.status(400).json({ error: 'Selected category does not exist' });
      }
    }

    if (parsed.data.verificationStatus === 'officially_verified') {
      updates.lastVerifiedAt = new Date();
    }

    const [updated] = await db
      .update(websites)
      .set(updates)
      .where(eq(websites.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Website not found' });
    }

    await logAdminAction(req.authUser!.id, 'UPDATE_WEBSITE', 'website', updated.id, {
      fields: Object.keys(parsed.data),
      verificationStatus: updated.verificationStatus,
    });

    res.json({ website: updated });
  } catch (error) {
    console.error('Admin update website failed:', error);
    res.status(500).json({ error: 'Failed to update website' });
  }
});

// Live SSRF-safe link accessibility check (does NOT auto-mark official!)
adminRouter.post('/api/admin/websites/:id/check-link', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid website id' });
    }

    const [site] = await db.select().from(websites).where(eq(websites.id, id)).limit(1);
    if (!site) {
      return res.status(404).json({ error: 'Website not found' });
    }

    const safe = validateExternalUrl(site.url);
    if (!safe.valid || !safe.normalizedUrl) {
      return res.status(400).json({ error: 'Stored URL failed security validation' });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    let reachable = false;
    let statusCode = 0;
    let redirected = false;
    let finalUrl = safe.normalizedUrl;

    let currentUrl = safe.normalizedUrl;
    try {
      for (let hop = 0; hop < 4; hop++) {
        const response = await fetch(currentUrl, {
          method: 'HEAD',
          redirect: 'manual',
          signal: controller.signal,
        });
        statusCode = response.status;
        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get('location');
          const nextSafe = resolveSafeRedirectUrl(currentUrl, location);
          if (!nextSafe.valid || !nextSafe.normalizedUrl) {
            reachable = false;
            break;
          }
          redirected = true;
          currentUrl = nextSafe.normalizedUrl;
          finalUrl = currentUrl;
          continue;
        }
        reachable = response.ok || (response.status >= 400 && response.status < 405);
        finalUrl = currentUrl;
        break;
      }
    } catch {
      reachable = false;
    } finally {
      clearTimeout(timer);
    }

    const httpsSupported = finalUrl.startsWith('https://');
    await db
      .update(websites)
      .set({
        httpsAvailable: httpsSupported,
        updatedAt: new Date(),
      })
      .where(eq(websites.id, site.id));

    await logAdminAction(req.authUser!.id, 'CHECK_WEBSITE_LINK', 'website', site.id, {
      reachable,
      statusCode,
      redirected,
      httpsSupported,
    });

    res.json({
      reachable,
      statusCode,
      redirected,
      finalUrl,
      httpsSupported,
    });
  } catch (error) {
    console.error('Link check failed:', error);
    res.status(500).json({ error: 'Failed to inspect URL' });
  }
});

adminRouter.delete('/api/admin/websites/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid website id' });
    }

    const [deleted] = await db.delete(websites).where(eq(websites.id, id)).returning();
    if (!deleted) {
      return res.status(404).json({ error: 'Website not found' });
    }

    await logAdminAction(req.authUser!.id, 'DELETE_WEBSITE', 'website', id, {
      nameEn: deleted.nameEn,
    });

    res.json({ deletedId: id });
  } catch (error) {
    console.error('Admin delete website failed:', error);
    res.status(500).json({ error: 'Failed to delete website' });
  }
});

// Category Management
adminRouter.get('/api/admin/categories', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const [cats, subs] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
      db.select().from(subcategories).orderBy(asc(subcategories.sortOrder), asc(subcategories.id)),
    ]);
    res.json({ categories: cats, subcategories: subs });
  } catch (error) {
    console.error('Admin categories failed:', error);
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

const categorySchema = z.object({
  nameEn: z.string().trim().min(2).max(100),
  nameBn: z.string().trim().min(1).max(100),
  descriptionEn: z.string().trim().max(400).optional().default(''),
  descriptionBn: z.string().trim().max(400).optional().default(''),
  icon: z.string().trim().min(1).max(60).optional().default('Globe'),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

adminRouter.post('/api/admin/categories', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid category fields' });
    }
    const slug = `${slugify(parsed.data.nameEn)}-${Date.now().toString(36).slice(-3)}`;
    const [created] = await db
      .insert(categories)
      .values({ ...parsed.data, slug })
      .returning();

    await logAdminAction(req.authUser!.id, 'CREATE_CATEGORY', 'category', created.id, {
      nameEn: created.nameEn,
    });
    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Create category failed:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

adminRouter.patch('/api/admin/categories/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = categorySchema.partial().safeParse(req.body);
    if (!Number.isFinite(id) || id <= 0 || !parsed.success) {
      return res.status(400).json({ error: 'Invalid category payload' });
    }

    const [updated] = await db
      .update(categories)
      .set(parsed.data)
      .where(eq(categories.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Category not found' });

    await logAdminAction(req.authUser!.id, 'UPDATE_CATEGORY', 'category', id, parsed.data);
    res.json({ category: updated });
  } catch (error) {
    console.error('Update category failed:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

adminRouter.delete('/api/admin/categories/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid category id' });
    }
    const [{ value: siteCount }] = await db
      .select({ value: count() })
      .from(websites)
      .where(eq(websites.categoryId, id));

    if (Number(siteCount) > 0) {
      return res.status(400).json({
        error: 'Cannot delete a category that still contains websites. Reassign or remove them first.',
      });
    }

    const [deleted] = await db.delete(categories).where(eq(categories.id, id)).returning();
    if (!deleted) {
      return res.status(404).json({ error: 'Category not found' });
    }
    await logAdminAction(req.authUser!.id, 'DELETE_CATEGORY', 'category', id);
    res.json({ deletedId: id });
  } catch (error) {
    console.error('Delete category failed:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

const subcategorySchema = z.object({
  categoryId: z.number().int().positive(),
  nameEn: z.string().trim().min(2).max(100),
  nameBn: z.string().trim().min(1).max(100),
  sortOrder: z.number().int().optional().default(0),
});

adminRouter.post('/api/admin/subcategories', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = subcategorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid subcategory payload' });
    }
    const catExists = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, parsed.data.categoryId))
      .limit(1);
    if (!catExists[0]) {
      return res.status(400).json({ error: 'Parent category does not exist' });
    }
    const slug = `${slugify(parsed.data.nameEn)}-${Date.now().toString(36).slice(-3)}`;
    const [created] = await db
      .insert(subcategories)
      .values({ ...parsed.data, slug })
      .returning();

    await logAdminAction(req.authUser!.id, 'CREATE_SUBCATEGORY', 'subcategory', created.id, {
      nameEn: created.nameEn,
    });
    res.status(201).json({ subcategory: created });
  } catch (error) {
    console.error('Create subcategory failed:', error);
    res.status(500).json({ error: 'Failed to create subcategory' });
  }
});

adminRouter.delete('/api/admin/subcategories/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid subcategory id' });
    }
    const [deleted] = await db.delete(subcategories).where(eq(subcategories.id, id)).returning();
    if (!deleted) {
      return res.status(404).json({ error: 'Subcategory not found' });
    }
    await logAdminAction(req.authUser!.id, 'DELETE_SUBCATEGORY', 'subcategory', id);
    res.json({ deletedId: id });
  } catch (error) {
    console.error('Delete subcategory failed:', error);
    res.status(500).json({ error: 'Failed to delete subcategory' });
  }
});

// User Management
adminRouter.get('/api/admin/users', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const allProfiles = await db.select().from(profiles).orderBy(desc(profiles.createdAt));
    const allRoles = await db.select().from(userRoles);

    const roleMap = new Map<number, string[]>();
    for (const r of allRoles) {
      const list = roleMap.get(r.userId) ?? [];
      list.push(r.role);
      roleMap.set(r.userId, list);
    }

    res.json({
      items: allProfiles.map((p) => ({
        ...p,
        roles: roleMap.get(p.id) ?? ['user'],
      })),
    });
  } catch (error) {
    console.error('Admin users failed:', error);
    res.status(500).json({ error: 'Failed to load users' });
  }
});

const userUpdateSchema = z.object({
  isSuspended: z.boolean().optional(),
  role: z.enum(['user', 'moderator', 'admin']).optional(),
});

adminRouter.patch('/api/admin/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = userUpdateSchema.safeParse(req.body);
    if (!Number.isFinite(id) || id <= 0 || !parsed.success) {
      return res.status(400).json({ error: 'Invalid user update payload' });
    }

    const [targetUser] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (id === req.authUser!.id && parsed.data.isSuspended === true) {
      return res.status(400).json({ error: 'Cannot suspend your own active admin account' });
    }
    if (id === req.authUser!.id && parsed.data.role && parsed.data.role !== 'admin') {
      return res.status(400).json({ error: 'Cannot remove admin role from your own account' });
    }

    if (parsed.data.isSuspended !== undefined) {
      await db
        .update(profiles)
        .set({ isSuspended: parsed.data.isSuspended, updatedAt: new Date() })
        .where(eq(profiles.id, id));
    }

    if (parsed.data.role) {
      await db.delete(userRoles).where(eq(userRoles.userId, id));
      await db.insert(userRoles).values({
        userId: id,
        role: parsed.data.role,
        assignedBy: req.authUser!.id,
      });
    }

    await logAdminAction(req.authUser!.id, 'UPDATE_USER', 'user', id, parsed.data);
    res.json({ updated: true });
  } catch (error) {
    console.error('Admin user update failed:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Submission Management
adminRouter.get('/api/admin/submissions', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db
      .select({
        submission: submissions,
        category: categories,
        submitterEmail: profiles.email,
        submitterName: profiles.fullName,
      })
      .from(submissions)
      .innerJoin(categories, eq(submissions.categoryId, categories.id))
      .innerJoin(profiles, eq(submissions.userId, profiles.id))
      .orderBy(desc(submissions.createdAt));

    res.json({
      items: rows.map((r) => ({
        ...r.submission,
        category: r.category,
        submitterEmail: r.submitterEmail,
        submitterName: r.submitterName,
      })),
    });
  } catch (error) {
    console.error('Admin submissions failed:', error);
    res.status(500).json({ error: 'Failed to load submissions' });
  }
});

const reviewSubmissionSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending']),
  adminNotes: z.string().trim().max(600).optional().default(''),
  publishToDirectory: z.boolean().optional().default(false),
  verificationStatus: z
    .enum(['officially_verified', 'not_yet_verified', 'user_submitted'])
    .optional()
    .default('user_submitted'),
  websiteName: z.string().trim().min(2).max(160).optional(),
  websiteNameBn: z.string().trim().max(160).optional(),
  description: z.string().trim().min(10).max(1200).optional(),
});

adminRouter.patch('/api/admin/submissions/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const parsed = reviewSubmissionSchema.safeParse(req.body);
    if (!Number.isFinite(id) || !parsed.success) {
      return res.status(400).json({ error: 'Invalid review payload' });
    }

    const [existing] = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
    if (!existing) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    const [updated] = await db
      .update(submissions)
      .set({
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes,
        websiteName: parsed.data.websiteName ?? existing.websiteName,
        websiteNameBn: parsed.data.websiteNameBn ?? existing.websiteNameBn,
        description: parsed.data.description ?? existing.description,
        reviewedBy: req.authUser!.id,
        reviewedAt: new Date(),
      })
      .where(eq(submissions.id, id))
      .returning();

    let createdWebsiteId: number | null = null;
    if (parsed.data.status === 'approved' && parsed.data.publishToDirectory) {
      const safe = validateExternalUrl(updated.url);
      if (safe.valid && safe.normalizedUrl && safe.domain) {
        const slug = `${slugify(updated.websiteName)}-${Date.now().toString(36).slice(-4)}`;
        const [site] = await db
          .insert(websites)
          .values({
            slug,
            nameEn: updated.websiteName,
            nameBn: updated.websiteNameBn || updated.websiteName,
            url: safe.normalizedUrl,
            domain: safe.domain,
            descriptionEn: updated.description,
            descriptionBn: updated.description,
            organizationEn: updated.organization,
            organizationBn: updated.organization,
            categoryId: updated.categoryId,
            subcategoryId: updated.subcategoryId,
            sector: updated.sector,
            verificationStatus: parsed.data.verificationStatus,
            httpsAvailable: Boolean(safe.httpsAvailable),
            officialSourceRef: updated.supportingInfo,
            lastVerifiedAt:
              parsed.data.verificationStatus === 'officially_verified' ? new Date() : null,
            isActive: true,
            isFeatured: false,
            keywords: `${updated.websiteName}, ${updated.organization}`,
            createdBy: req.authUser!.id,
          })
          .onConflictDoNothing({ target: websites.url })
          .returning();
        createdWebsiteId = site?.id ?? null;
      }
    }

    await logAdminAction(req.authUser!.id, 'REVIEW_SUBMISSION', 'submission', id, {
      status: updated.status,
      publishedWebsiteId: createdWebsiteId,
    });

    res.json({ submission: updated, publishedWebsiteId: createdWebsiteId });
  } catch (error) {
    console.error('Review submission failed:', error);
    res.status(500).json({ error: 'Failed to update submission' });
  }
});

// Site Settings Management
const ALLOWED_SETTINGS_KEYS = new Set([
  'site_name',
  'site_name_bn',
  'tagline_en',
  'tagline_bn',
  'logo_url',
  'contact_email',
  'contact_phone',
  'contact_address_en',
  'contact_address_bn',
  'social_links',
  'seo',
  'default_language',
  'homepage_sections',
]);

const settingsPatchSchema = z.record(z.string(), z.unknown());

adminRouter.patch('/api/admin/settings', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = settingsPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid settings payload' });
    }

    const entries = Object.entries(parsed.data).filter(([key]) => ALLOWED_SETTINGS_KEYS.has(key));
    if (entries.length === 0) {
      return res.status(400).json({ error: 'No valid settings keys provided' });
    }

    const STRING_SETTINGS_KEYS = new Set([
      'site_name',
      'site_name_bn',
      'tagline_en',
      'tagline_bn',
      'contact_email',
      'contact_phone',
      'contact_address_en',
      'contact_address_bn',
    ]);

    for (const [key, value] of entries) {
      if (key === 'logo_url') {
        const logoCheck = validateLogoUrl(typeof value === 'string' ? value : '');
        if (!logoCheck.valid) {
          return res.status(400).json({ error: logoCheck.error || 'Invalid logo URL' });
        }
      } else if (key === 'default_language' && value !== 'en' && value !== 'bn') {
        return res.status(400).json({ error: 'Invalid default language' });
      } else if (STRING_SETTINGS_KEYS.has(key) && (typeof value !== 'string' || value.length > 300)) {
        return res.status(400).json({ error: `Invalid string value for ${key}` });
      } else if (key === 'seo' && (typeof value !== 'object' || value === null || Array.isArray(value))) {
        return res.status(400).json({ error: 'Invalid SEO settings payload' });
      } else if (
        key === 'social_links' &&
        (typeof value !== 'object' || value === null || Array.isArray(value))
      ) {
        return res.status(400).json({ error: 'Invalid social links payload' });
      } else if (key === 'homepage_sections' && !Array.isArray(value)) {
        return res.status(400).json({ error: 'Invalid homepage sections payload' });
      }
    }

    for (const [key, value] of entries) {
      await db
        .insert(siteSettings)
        .values({
          key,
          value,
          updatedBy: req.authUser!.id,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: {
            value,
            updatedBy: req.authUser!.id,
            updatedAt: new Date(),
          },
        });
    }

    await logAdminAction(req.authUser!.id, 'UPDATE_SETTINGS', 'site_settings', 'global', {
      keys: entries.map(([k]) => k),
    });

    res.json({ updated: true });
  } catch (error) {
    console.error('Admin settings failed:', error);
    res.status(500).json({ error: 'Failed to update site settings' });
  }
});
