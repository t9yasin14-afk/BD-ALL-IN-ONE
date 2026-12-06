import React from 'react';
import { Link, NavLink, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  FolderTree,
  Globe,
  Inbox,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OfficialLogo } from '../../components/OfficialLogo';

export function AdminLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { lang, profile, authLoading, isAdmin, ensureAuthReady, logout } = useApp();
  const [authReady, setAuthReady] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    ensureAuthReady().finally(() => {
      if (active) setAuthReady(true);
    });
    return () => {
      active = false;
    };
  }, [ensureAuthReady]);

  if (!authReady || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-slate-600">
        {lang === 'bn' ? 'অ্যাডমিন প্যানেল লোড হচ্ছে...' : 'Loading Admin Panel...'}
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#D92638] mx-auto mb-3" aria-hidden="true" />
          <h1 className="font-display font-bold text-xl text-slate-900">
            {lang === 'bn' ? 'প্রবেশাধিকার সংরক্ষিত' : 'Administrator Access Required'}
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {lang === 'bn'
              ? `বর্তমান অ্যাকাউন্ট (${profile.email}) অ্যাডমিন অনুমতিপ্রাপ্ত নয়।`
              : `Your account (${profile.email}) does not have administrator permissions.`}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg"
            >
              {lang === 'bn' ? 'হোমপেজে যান' : 'Return Home'}
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#006A4E] rounded-lg"
            >
              {lang === 'bn' ? 'লগআউট' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    {
      to: '/admin',
      end: true,
      icon: LayoutDashboard,
      label: lang === 'bn' ? 'ড্যাশবোর্ড' : 'Overview',
    },
    {
      to: '/admin/websites',
      icon: Globe,
      label: lang === 'bn' ? 'ওয়েবসাইট ব্যবস্থাপনা' : 'Websites',
    },
    {
      to: '/admin/categories',
      icon: FolderTree,
      label: lang === 'bn' ? 'ক্যাটাগরি' : 'Categories',
    },
    {
      to: '/admin/submissions',
      icon: Inbox,
      label: lang === 'bn' ? 'প্রস্তাবনা পর্যালোচনা' : 'Submissions',
    },
    {
      to: '/admin/users',
      icon: Users,
      label: lang === 'bn' ? 'ব্যবহারকারী' : 'Users',
    },
    {
      to: '/admin/settings',
      icon: Settings,
      label: lang === 'bn' ? 'সাইট সেটিংস' : 'Settings',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between lg:block">
          <Link to="/admin" className="flex items-center gap-2.5">
            <OfficialLogo className="h-9 w-auto" />
            <span className="font-display font-bold text-sm text-slate-900 whitespace-nowrap">
              BD ALL IN ONE
            </span>
          </Link>
        </div>

        <nav
          aria-label="Admin navigation"
          className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#006A4E] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 mt-auto border-t border-slate-200">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#006A4E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'মূল ওয়েবসাইটে ফিরুন' : 'Back to Public Site'}</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-500">
            <span>Admin</span>
            <span className="mx-2">/</span>
            <span className="font-semibold text-slate-900">{title}</span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-slate-600 hidden sm:inline">{profile.email}</span>
            <Link
              to="/"
              className="lg:hidden px-3 py-1.5 border border-slate-200 rounded-lg text-slate-700 font-medium"
            >
              {lang === 'bn' ? 'পাবলিক সাইট' : 'Public Site'}
            </Link>
          </div>
        </header>

        <main className="p-6 max-w-6xl w-full">{children}</main>
      </div>
    </div>
  );
}
