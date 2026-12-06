import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { Client } from 'pg';
import {defineConfig} from 'vite';
import {buildCanonicalDirectorySnapshot, DEFAULT_SITE_SETTINGS} from './src/db/seed.ts';

async function loadDirectorySnapshotForBuild() {
  const {SQL_HOST, SQL_DB_NAME, SQL_USER, SQL_PASSWORD} = process.env;
  if (SQL_HOST && SQL_DB_NAME && SQL_USER && SQL_PASSWORD) {
    const client = new Client({
      host: SQL_HOST,
      user: SQL_USER,
      password: SQL_PASSWORD,
      database: SQL_DB_NAME,
      connectionTimeoutMillis: 4000,
    });
    try {
      await client.connect();
      const catRes = await client.query(
        `SELECT id, slug, name_en AS "nameEn", name_bn AS "nameBn", description_en AS "descriptionEn", description_bn AS "descriptionBn", icon, sort_order AS "sortOrder", is_active AS "isActive" FROM categories WHERE is_active = true ORDER BY sort_order ASC, id ASC`
      );
      const subRes = await client.query(
        `SELECT id, category_id AS "categoryId", slug, name_en AS "nameEn", name_bn AS "nameBn", sort_order AS "sortOrder", is_active AS "isActive" FROM subcategories WHERE is_active = true ORDER BY sort_order ASC, id ASC`
      );
      const webRes = await client.query(
        `SELECT id, slug, name_en AS "nameEn", name_bn AS "nameBn", url, domain, description_en AS "descriptionEn", description_bn AS "descriptionBn", organization_en AS "organizationEn", organization_bn AS "organizationBn", logo_url AS "logoUrl", category_id AS "categoryId", subcategory_id AS "subcategoryId", sector, verification_status AS "verificationStatus", https_available AS "httpsAvailable", official_source_ref AS "officialSourceRef", last_verified_at AS "lastVerifiedAt", is_active AS "isActive", is_featured AS "isFeatured", division, district, upazila, keywords, visit_count AS "visitCount", created_at AS "createdAt", updated_at AS "updatedAt" FROM websites WHERE is_active = true ORDER BY is_featured DESC, visit_count DESC, id ASC`
      );
      const setRes = await client.query(`SELECT key, value FROM site_settings`);
      if (catRes.rows.length > 0 && webRes.rows.length > 0) {
        const settings: Record<string, unknown> = {...DEFAULT_SITE_SETTINGS};
        for (const row of setRes.rows) {
          settings[row.key] = row.value;
        }
        return {
          settings,
          categories: catRes.rows,
          subcategories: subRes.rows,
          websites: webRes.rows,
        };
      }
    } catch (err) {
      console.warn(
        'Static snapshot build: live SQL export skipped, using canonical catalog:',
        err instanceof Error ? err.message : String(err)
      );
    } finally {
      await client.end().catch(() => {});
    }
  }
  return buildCanonicalDirectorySnapshot();
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'export-static-directory',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error) return;
          const distDir = path.resolve(import.meta.dirname, 'dist');
          if (!fs.existsSync(distDir)) return;
          const snapshot = await loadDirectorySnapshotForBuild();
          const dataDir = path.join(distDir, 'data');
          fs.mkdirSync(dataDir, {recursive: true});
          fs.writeFileSync(
            path.join(dataDir, 'directory.json'),
            JSON.stringify(snapshot),
            'utf8'
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)/,
              },
            ],
          },
        },
      },
    },
  };
});
