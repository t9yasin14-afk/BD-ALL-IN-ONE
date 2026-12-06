import { useCallback, useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SubmissionItem } from '../../types/directory';
import { getSafeHref } from '../../utils/directory';
import { AdminLayout } from './AdminLayout';

export function AdminSubmissionsPage() {
  const { lang, getToken, refreshBootstrap } = useApp();
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState<Record<number, string>>({});
  const [verifyMap, setVerifyMap] = useState<
    Record<number, 'user_submitted' | 'not_yet_verified' | 'officially_verified'>
  >({});
  const [feedback, setFeedback] = useState('');

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        setFeedback('Authentication session expired. Please sign in again.');
        return;
      }
      const res = await fetch('/api/admin/submissions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
      } else {
        setFeedback('Failed to load submissions.');
      }
    } catch {
      setFeedback('Network error loading submissions.');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const handleReview = async (
    sub: SubmissionItem,
    status: 'approved' | 'rejected',
    publishToDirectory: boolean
  ) => {
    setFeedback('');
    try {
      const token = await getToken();
      if (!token) return;

      const res = await fetch(`/api/admin/submissions/${sub.id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          adminNotes: notesMap[sub.id] ?? sub.adminNotes ?? '',
          publishToDirectory,
          verificationStatus: verifyMap[sub.id] ?? 'user_submitted',
        }),
      });

      if (res.ok) {
        setFeedback(`Submission #${sub.id} marked as ${status}.`);
        await loadSubmissions();
        await refreshBootstrap();
      } else {
        const data = await res.json().catch(() => ({}));
        setFeedback(data.error || `Failed to update submission #${sub.id}.`);
      }
    } catch {
      setFeedback(`Network error updating submission #${sub.id}.`);
    }
  };

  return (
    <AdminLayout title={lang === 'bn' ? 'প্রস্তাবনা পর্যালোচনা' : 'Submission Management'}>
      <div className="space-y-4">
        {feedback && (
          <div className="p-3 rounded-lg bg-slate-900 text-white text-xs">{feedback}</div>
        )}

        {loading ? (
          <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
        ) : items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            No user submissions yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((sub) => (
              <div
                key={sub.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display font-bold text-base text-slate-900">
                        {sub.websiteName}
                      </h2>
                      <span
                        className={`text-xs font-semibold capitalize ${
                          sub.status === 'approved'
                            ? 'text-[#006A4E]'
                            : sub.status === 'rejected'
                            ? 'text-[#D92638]'
                            : 'text-amber-700'
                        }`}
                      >
                        · {sub.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {sub.organization} · {sub.sector} · {sub.category?.nameEn} · Submitted by{' '}
                      <span className="font-mono">{sub.submitterEmail}</span>
                    </p>
                  </div>

                  <a
                    href={getSafeHref(sub.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-[#006A4E] hover:underline"
                  >
                    <span>{sub.url}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <p className="text-sm text-slate-700">{sub.description}</p>
                {sub.supportingInfo && (
                  <p className="text-xs text-slate-500">
                    <strong>Supporting reference:</strong> {sub.supportingInfo}
                  </p>
                )}

                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label
                      htmlFor={`sub-verify-${sub.id}`}
                      className="block text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Verification Label on Publish
                    </label>
                    <select
                      id={`sub-verify-${sub.id}`}
                      value={verifyMap[sub.id] ?? 'user_submitted'}
                      onChange={(e) =>
                        setVerifyMap((m) => ({
                          ...m,
                          [sub.id]: e.target.value as
                            | 'user_submitted'
                            | 'not_yet_verified'
                            | 'officially_verified',
                        }))
                      }
                      className="w-full h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="user_submitted">User Submitted</option>
                      <option value="not_yet_verified">Not Yet Verified</option>
                      <option value="officially_verified">Officially Verified</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`sub-notes-${sub.id}`}
                      className="block text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Admin Notes
                    </label>
                    <input
                      id={`sub-notes-${sub.id}`}
                      type="text"
                      value={notesMap[sub.id] ?? sub.adminNotes ?? ''}
                      onChange={(e) =>
                        setNotesMap((m) => ({ ...m, [sub.id]: e.target.value }))
                      }
                      placeholder="Optional note..."
                      className="w-full h-9 px-2.5 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReview(sub, 'approved', true)}
                      className="px-3 py-2 text-xs font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg"
                    >
                      Approve & Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(sub, 'rejected', false)}
                      className="px-3 py-2 text-xs font-semibold text-[#D92638] border border-[#D92638]/30 hover:bg-red-50 rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
