import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AdminLayout } from './AdminLayout';

interface AdminStats {
  totalWebsites: number;
  verifiedWebsites: number;
  pendingSubmissions: number;
  totalCategories: number;
  totalUsers: number;
  totalVisits: number;
  visitsLast7Days: number;
}

interface AuditLog {
  id: number;
  action: string;
  targetType: string;
  targetId: string;
  adminEmail: string | null;
  createdAt: string;
}

export function AdminDashboardPage() {
  const { lang, getToken } = useApp();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [topQueries, setTopQueries] = useState<{ query: string; searches: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setError('');
        const token = await getToken();
        if (!token) {
          setError('Authentication session expired. Please sign in again.');
          return;
        }
        const res = await fetch('/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          setError('Failed to load admin overview statistics.');
          return;
        }
        const data = await res.json();
        setStats(data.stats);
        setLogs(data.recentAuditLogs ?? []);
        setTopQueries(data.topSearchQueries ?? []);
      } catch {
        setError('Network error loading admin overview.');
      } finally {
        setLoading(false);
      }
    })();
  }, [getToken]);

  return (
    <AdminLayout title={lang === 'bn' ? 'ড্যাশবোর্ড' : 'Overview'}>
      {loading ? (
        <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : error || !stats ? (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-5 text-sm">
          {error || 'Unable to load dashboard statistics.'}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { label: lang === 'bn' ? 'মোট ওয়েবসাইট' : 'Total Websites', value: stats.totalWebsites },
              { label: lang === 'bn' ? 'যাচাইকৃত ওয়েবসাইট' : 'Officially Verified', value: stats.verifiedWebsites },
              { label: lang === 'bn' ? 'অপেক্ষমাণ প্রস্তাবনা' : 'Pending Submissions', value: stats.pendingSubmissions },
              { label: lang === 'bn' ? 'ক্যাটাগরি' : 'Categories', value: stats.totalCategories },
              { label: lang === 'bn' ? 'নিবন্ধিত ব্যবহারকারী' : 'Registered Users', value: stats.totalUsers },
              { label: lang === 'bn' ? 'মোট ভিজিট' : 'Total Recorded Visits', value: stats.totalVisits },
              { label: lang === 'bn' ? 'গত ৭ দিনের ভিজিট' : 'Visits (Last 7 Days)', value: stats.visitsLast7Days },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded-xl p-5"
              >
                <div className="text-xs font-medium text-slate-500">{item.label}</div>
                <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-base text-slate-900">
                  {lang === 'bn' ? 'অ্যাডমিন অডিট লগ' : 'Recent Admin Audit Logs'}
                </h2>
                <Link to="/admin/submissions" className="text-xs font-semibold text-[#006A4E] hover:underline">
                  {lang === 'bn' ? 'প্রস্তাবনা দেখুন' : 'Review Submissions'}
                </Link>
              </div>
              {logs.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  {lang === 'bn' ? 'এখনও কোনো অডিট লগ নেই।' : 'No administrative actions logged yet.'}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Action</th>
                        <th className="py-2 pr-3 font-semibold">Target</th>
                        <th className="py-2 pr-3 font-semibold">Admin</th>
                        <th className="py-2 font-semibold">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {logs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2.5 pr-3 font-mono font-medium text-slate-900">
                            {log.action}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600">
                            {log.targetType} #{log.targetId}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-slate-600">
                            {log.adminEmail || '—'}
                          </td>
                          <td className="py-2.5 font-mono text-slate-500 tabular-nums">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="font-display font-bold text-base text-slate-900 mb-4">
                {lang === 'bn' ? 'জনপ্রিয় অনুসন্ধান' : 'Top Search Queries'}
              </h2>
              {topQueries.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  {lang === 'bn' ? 'কোনো অনুসন্ধান তথ্য নেই।' : 'No search queries logged yet.'}
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {topQueries.map((q) => (
                    <li key={q.query} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-slate-800 truncate">{q.query}</span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {q.searches}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
