import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { WebsiteDetailPage } from './pages/WebsiteDetailPage';
import { BookmarksPage } from './pages/BookmarksPage';
import {
  AboutPage,
  ContactPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from './pages/InfoPages';

const DistrictsPage = lazy(() =>
  import('./pages/DistrictsPage').then((m) => ({ default: m.DistrictsPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminWebsitesPage = lazy(() =>
  import('./pages/admin/AdminWebsitesPage').then((m) => ({ default: m.AdminWebsitesPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminSubmissionsPage = lazy(() =>
  import('./pages/admin/AdminSubmissionsPage').then((m) => ({ default: m.AdminSubmissionsPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center text-sm text-slate-500">
      Loading...
    </div>
  );
}

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <Layout>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public Directory Pages */}
            <Route
              path="/"
              element={
                <PublicShell>
                  <HomePage />
                </PublicShell>
              }
            />
            <Route
              path="/websites"
              element={
                <PublicShell>
                  <DirectoryPage mode="all" />
                </PublicShell>
              }
            />
            <Route
              path="/government"
              element={
                <PublicShell>
                  <DirectoryPage mode="government" />
                </PublicShell>
              }
            />
            <Route
              path="/private"
              element={
                <PublicShell>
                  <DirectoryPage mode="private" />
                </PublicShell>
              }
            />
            <Route
              path="/categories"
              element={
                <PublicShell>
                  <CategoriesPage />
                </PublicShell>
              }
            />
            <Route
              path="/categories/:slug"
              element={
                <PublicShell>
                  <DirectoryPage mode="category" />
                </PublicShell>
              }
            />
            <Route
              path="/websites/:slug"
              element={
                <PublicShell>
                  <WebsiteDetailPage />
                </PublicShell>
              }
            />
            <Route
              path="/search"
              element={
                <PublicShell>
                  <DirectoryPage mode="search" />
                </PublicShell>
              }
            />
            <Route
              path="/popular"
              element={
                <PublicShell>
                  <DirectoryPage mode="popular" />
                </PublicShell>
              }
            />
            <Route
              path="/recent"
              element={
                <PublicShell>
                  <DirectoryPage mode="recent" />
                </PublicShell>
              }
            />
            <Route
              path="/districts"
              element={
                <PublicShell>
                  <DistrictsPage />
                </PublicShell>
              }
            />
            <Route
              path="/bookmarks"
              element={
                <PublicShell>
                  <BookmarksPage />
                </PublicShell>
              }
            />
            <Route
              path="/about"
              element={
                <PublicShell>
                  <AboutPage />
                </PublicShell>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicShell>
                  <ContactPage />
                </PublicShell>
              }
            />
            <Route
              path="/privacy"
              element={
                <PublicShell>
                  <PrivacyPage />
                </PublicShell>
              }
            />
            <Route
              path="/terms"
              element={
                <PublicShell>
                  <TermsPage />
                </PublicShell>
              }
            />

            {/* Protected Admin Portal (Separate from public navigation) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/websites" element={<AdminWebsitesPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/submissions" element={<AdminSubmissionsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />

            {/* 404 */}
            <Route
              path="*"
              element={
                <PublicShell>
                  <NotFoundPage />
                </PublicShell>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
