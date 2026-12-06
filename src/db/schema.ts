import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. User Profiles (linked to Firebase Auth UID)
export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    fullName: text('full_name').default('').notNull(),
    avatarUrl: text('avatar_url').default('').notNull(),
    preferredLanguage: text('preferred_language').default('en').notNull(), // 'en' | 'bn'
    emailVerified: boolean('email_verified').default(false).notNull(),
    isSuspended: boolean('is_suspended').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('profiles_uid_idx').on(table.uid),
    index('profiles_email_idx').on(table.email),
  ]
);

// 2. User Roles (RBAC)
export const userRoles = pgTable(
  'user_roles',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    role: text('role').default('user').notNull(), // 'user' | 'moderator' | 'admin'
    assignedBy: integer('assigned_by').references(() => profiles.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_roles_user_role_idx').on(table.userId, table.role)]
);

// 3. Categories
export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameBn: text('name_bn').notNull(),
    descriptionEn: text('description_en').default('').notNull(),
    descriptionBn: text('description_bn').default('').notNull(),
    icon: text('icon').default('Globe').notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('categories_slug_idx').on(table.slug),
    index('categories_sort_idx').on(table.sortOrder),
  ]
);

// 4. Subcategories
export const subcategories = pgTable(
  'subcategories',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'cascade' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameBn: text('name_bn').notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('subcategories_slug_idx').on(table.slug),
    index('subcategories_category_idx').on(table.categoryId),
  ]
);

// 5. Websites Directory
export const websites = pgTable(
  'websites',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameBn: text('name_bn').notNull(),
    url: text('url').notNull(),
    domain: text('domain').notNull(),
    descriptionEn: text('description_en').notNull(),
    descriptionBn: text('description_bn').notNull(),
    organizationEn: text('organization_en').notNull(),
    organizationBn: text('organization_bn').notNull(),
    logoUrl: text('logo_url').default('').notNull(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'restrict' })
      .notNull(),
    subcategoryId: integer('subcategory_id').references(() => subcategories.id, {
      onDelete: 'set null',
    }),
    sector: text('sector').default('government').notNull(), // 'government' | 'private'
    verificationStatus: text('verification_status').default('not_yet_verified').notNull(), // 'officially_verified' | 'not_yet_verified' | 'user_submitted' | 'temporarily_unavailable'
    httpsAvailable: boolean('https_available').default(true).notNull(),
    officialSourceRef: text('official_source_ref').default('').notNull(),
    lastVerifiedAt: timestamp('last_verified_at'),
    isActive: boolean('is_active').default(true).notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    division: text('division').default('').notNull(),
    district: text('district').default('').notNull(),
    upazila: text('upazila').default('').notNull(),
    keywords: text('keywords').default('').notNull(),
    visitCount: integer('visit_count').default(0).notNull(),
    createdBy: integer('created_by').references(() => profiles.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('websites_slug_idx').on(table.slug),
    uniqueIndex('websites_url_idx').on(table.url),
    index('websites_category_idx').on(table.categoryId),
    index('websites_sector_idx').on(table.sector),
    index('websites_verification_idx').on(table.verificationStatus),
    index('websites_district_idx').on(table.division, table.district),
    index('websites_visits_idx').on(table.visitCount),
  ]
);

// 6. Bookmarks
export const bookmarks = pgTable(
  'bookmarks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    websiteId: integer('website_id')
      .references(() => websites.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bookmarks_user_website_idx').on(table.userId, table.websiteId),
    index('bookmarks_user_idx').on(table.userId),
  ]
);

// 7. User Submissions
export const submissions = pgTable(
  'submissions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    websiteName: text('website_name').notNull(),
    websiteNameBn: text('website_name_bn').default('').notNull(),
    url: text('url').notNull(),
    description: text('description').notNull(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'restrict' })
      .notNull(),
    subcategoryId: integer('subcategory_id').references(() => subcategories.id, {
      onDelete: 'set null',
    }),
    organization: text('organization').notNull(),
    sector: text('sector').default('private').notNull(), // 'government' | 'private'
    supportingInfo: text('supporting_info').default('').notNull(),
    status: text('status').default('pending').notNull(), // 'pending' | 'approved' | 'rejected'
    adminNotes: text('admin_notes').default('').notNull(),
    reviewedBy: integer('reviewed_by').references(() => profiles.id, { onDelete: 'set null' }),
    reviewedAt: timestamp('reviewed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('submissions_user_idx').on(table.userId),
    index('submissions_status_idx').on(table.status),
  ]
);

// 8. Website Visits
export const websiteVisits = pgTable(
  'website_visits',
  {
    id: serial('id').primaryKey(),
    websiteId: integer('website_id')
      .references(() => websites.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id').references(() => profiles.id, { onDelete: 'set null' }),
    visitedAt: timestamp('visited_at').defaultNow().notNull(),
  },
  (table) => [
    index('website_visits_website_idx').on(table.websiteId),
    index('website_visits_user_idx').on(table.userId),
    index('website_visits_time_idx').on(table.visitedAt),
  ]
);

// 9. Search Logs
export const searchLogs = pgTable(
  'search_logs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => profiles.id, { onDelete: 'set null' }),
    query: text('query').notNull(),
    resultsCount: integer('results_count').default(0).notNull(),
    filters: jsonb('filters').$type<Record<string, unknown>>().default({}).notNull(),
    searchedAt: timestamp('searched_at').defaultNow().notNull(),
  },
  (table) => [
    index('search_logs_user_idx').on(table.userId),
    index('search_logs_time_idx').on(table.searchedAt),
  ]
);

// 10. Admin Audit Logs
export const adminAuditLogs = pgTable(
  'admin_audit_logs',
  {
    id: serial('id').primaryKey(),
    adminUserId: integer('admin_user_id')
      .references(() => profiles.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: text('target_id').default('').notNull(),
    details: jsonb('details').$type<Record<string, unknown>>().default({}).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('admin_audit_logs_time_idx').on(table.createdAt)]
);

// 11. Site Settings
export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: jsonb('value').$type<unknown>().notNull(),
  updatedBy: integer('updated_by').references(() => profiles.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 12. Contact Messages
export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const profilesRelations = relations(profiles, ({ many }) => ({
  roles: many(userRoles),
  bookmarks: many(bookmarks),
  submissions: many(submissions),
  visits: many(websiteVisits),
}));

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  profile: one(profiles, {
    fields: [userRoles.userId],
    references: [profiles.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  subcategories: many(subcategories),
  websites: many(websites),
}));

export const subcategoriesRelations = relations(subcategories, ({ one, many }) => ({
  category: one(categories, {
    fields: [subcategories.categoryId],
    references: [categories.id],
  }),
  websites: many(websites),
}));

export const websitesRelations = relations(websites, ({ one, many }) => ({
  category: one(categories, {
    fields: [websites.categoryId],
    references: [categories.id],
  }),
  subcategory: one(subcategories, {
    fields: [websites.subcategoryId],
    references: [subcategories.id],
  }),
  bookmarks: many(bookmarks),
  visits: many(websiteVisits),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(profiles, {
    fields: [bookmarks.userId],
    references: [profiles.id],
  }),
  website: one(websites, {
    fields: [bookmarks.websiteId],
    references: [websites.id],
  }),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  user: one(profiles, {
    fields: [submissions.userId],
    references: [profiles.id],
  }),
  category: one(categories, {
    fields: [submissions.categoryId],
    references: [categories.id],
  }),
}));

export const websiteVisitsRelations = relations(websiteVisits, ({ one }) => ({
  website: one(websites, {
    fields: [websiteVisits.websiteId],
    references: [websites.id],
  }),
  user: one(profiles, {
    fields: [websiteVisits.userId],
    references: [profiles.id],
  }),
}));
