import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Clock, Download, Loader2, Shield, Upload } from 'lucide-react';
import api from '../services/api';
import AnalyticsBarChart from '../components/AnalyticsBarChart';

const RANGES = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'All time', value: 'all' },
];

const ADMIN_TABS = [
  'Analytics & Reports',
  'Users & Audit Logs',
  'Products, Shipments & Trade Docs',
  'Bulk CSV Import',
];

const ADMIN_METRIC_LABELS = {
  totalUsers: 'Registered Users',
  totalBuyers: 'Buyers',
  totalSuppliers: 'Suppliers',
  totalProducts: 'Total Products',
  publishedProducts: 'Published Products',
  verifiedSuppliers: 'Verified Suppliers',
  pendingVerifications: 'Pending Verifications',
  totalEnquiries: 'Enquiries (Period)',
  totalOrders: 'Orders (Period)',
};

const REPORT_TYPES = [
  { type: 'enquiries', label: 'Enquiries CSV' },
  { type: 'orders', label: 'Orders CSV' },
  { type: 'suppliers', label: 'Suppliers CSV' },
  { type: 'products', label: 'Products CSV' },
];

export default function AdminAnalyticsPage() {
  const { user } = useOutletContext();
  const [tab, setTab] = useState(ADMIN_TABS[0]);
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exportNotice, setExportNotice] = useState('');
  const [csvText, setCsvText] = useState(
    'name,slug,description\nOptical Instruments,optical-instruments,Precision optical devices for industrial inspection'
  );
  const [importSummary, setImportSummary] = useState(null);
  const [version, setVersion] = useState(0);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      api.get('/analytics/admin', { params: { range } }),
      api.get('/admin/overview'),
    ])
      .then(([anaRes, ovRes]) => {
        if (!cancelled) {
          setData(anaRes.data);
          setOverview(ovRes.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Unable to load admin control center.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, range, version]);

  async function downloadCsv(type) {
    setExportNotice('');
    try {
      const res = await api.get(`/reports/${type}`, {
        params: { range, format: 'csv' },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `neon-${type}-report-${range}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setExportNotice(`Downloaded ${type} CSV report.`);
    } catch (err) {
      setExportNotice(
        err.response?.data?.message || `Unable to export ${type} report.`
      );
    }
  }

  async function togglePublication(productId, current) {
    setExportNotice('');
    try {
      await api.patch(`/admin/products/${productId}/publication`, {
        approvedForPublication: !current,
      });
      setVersion((v) => v + 1);
    } catch (err) {
      setExportNotice(err.response?.data?.message || 'Unable to update product.');
    }
  }

  async function reviewTradeDoc(docId, status) {
    setExportNotice('');
    try {
      await api.patch(`/trade-documents/${docId}/status`, {
        status,
        reviewNote:
          status === 'rejected' ? 'Rejected by admin review.' : 'Verified by admin.',
      });
      setVersion((v) => v + 1);
    } catch (err) {
      setExportNotice(err.response?.data?.message || 'Unable to update trade doc.');
    }
  }

  async function handleCsvImport(event) {
    event.preventDefault();
    setExportNotice('');
    setImportSummary(null);
    try {
      const res = await api.post('/admin/import/categories', { csv: csvText });
      setImportSummary(res.data.summary);
    } catch (err) {
      setExportNotice(err.response?.data?.message || 'CSV import failed.');
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-neon-navy">
            <Shield className="h-6 w-6 text-neon-orange" />
            Admin Control Center &amp; Analytics
          </h1>
          <p className="mt-1 text-xs text-neon-slate">
            Platform governance, analytics, audit logs, and enterprise CSV import/export.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Admin analytics date range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="cursor-pointer rounded-lg border border-neon-border bg-white px-3 py-2 text-xs font-semibold text-neon-navy outline-none focus:border-neon-orange"
            >
              {RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <Link
              to="/verification"
              className="rounded-lg bg-neon-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-neon-navy-light"
            >
              Review Verifications
            </Link>
          </div>
        )}
      </div>

      {!isAdmin ? (
        <p className="rounded-xl border border-neon-border bg-white p-5 text-sm text-neon-slate">
          Administrator privileges are required to view this page.
        </p>
      ) : (
        <>
          <nav aria-label="Admin Control Center" className="flex flex-wrap gap-2">
            {ADMIN_TABS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tab === t}
                onClick={() => setTab(t)}
                className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  tab === t
                    ? 'border-neon-orange bg-neon-orange text-white'
                    : 'border-neon-border bg-white text-neon-navy hover:bg-neon-muted'
                }`}
              >
                {t}
              </button>
            ))}
          </nav>

          {exportNotice && (
            <p role="status" className="text-xs font-semibold text-neon-navy">
              {exportNotice}
            </p>
          )}

          {loading ? (
            <div className="flex items-center gap-2 py-12 text-xs text-neon-slate">
              <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
              Loading admin control center...
            </div>
          ) : error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
              {error}
            </p>
          ) : (
            <>
              {tab === 'Analytics & Reports' && data && (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {Object.entries(data.summary || {}).map(([key, value]) => (
                      <div
                        key={key}
                        className="rounded-2xl border border-neon-border bg-white p-4 shadow-2xs"
                      >
                        <p className="text-2xl font-extrabold text-neon-navy">
                          {value}
                        </p>
                        <p className="mt-1 text-xs font-medium text-neon-slate">
                          {ADMIN_METRIC_LABELS[key] || key}
                        </p>
                      </div>
                    ))}
                  </div>

                  <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-bold text-neon-navy">
                          Marketplace Activity Reports (CSV Export)
                        </h2>
                        <p className="text-xs text-neon-slate">
                          Export filtered records for the selected date range ({range}).
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {REPORT_TYPES.map((rep) => (
                          <button
                            key={rep.type}
                            type="button"
                            onClick={() => downloadCsv(rep.type)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-neon-surface px-3 py-2 text-xs font-semibold text-neon-navy transition-colors hover:border-neon-orange hover:text-neon-orange-dark"
                          >
                            <Download className="h-3.5 w-3.5 text-neon-orange" />
                            {rep.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  <div className="grid gap-5 md:grid-cols-2">
                    <AnalyticsBarChart
                      title="Enquiries by Status"
                      items={data.charts?.enquiryBreakdown || []}
                    />
                    <AnalyticsBarChart
                      title="Orders by Status"
                      items={data.charts?.orderBreakdown || []}
                    />
                  </div>

                  <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-neon-navy">
                      <Clock className="h-4 w-4 text-neon-orange" />
                      Recent Marketplace Activity
                    </h2>
                    {data.recentActivity?.length === 0 ? (
                      <p className="mt-3 text-xs text-neon-slate">
                        No recent activity in this date range.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-neon-border text-xs">
                        {data.recentActivity.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-neon-muted px-2 py-0.5 text-[10px] font-semibold text-neon-navy">
                                {item.kind}
                              </span>
                              <span className="font-medium text-neon-navy">
                                {item.title}
                              </span>
                            </div>
                            <span className="text-[11px] text-neon-slate">
                              {new Date(item.at).toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </>
              )}

              {tab === 'Users & Audit Logs' && overview && (
                <div className="grid gap-5 lg:grid-cols-2">
                  <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-neon-navy">
                      Registered Users ({overview.users?.length || 0})
                    </h2>
                    <ul className="mt-3 max-h-96 divide-y divide-neon-border overflow-y-auto text-xs">
                      {(overview.users || []).map((u) => (
                        <li key={u._id} className="flex items-center justify-between py-2">
                          <div>
                            <strong className="text-neon-navy">{u.name}</strong>{' '}
                            <span className="text-neon-slate">({u.email})</span>
                          </div>
                          <span className="rounded-full bg-neon-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-neon-navy">
                            {u.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-neon-navy">
                      Immutable Audit Logs ({overview.auditLogs?.length || 0})
                    </h2>
                    <ul className="mt-3 max-h-96 divide-y divide-neon-border overflow-y-auto text-xs">
                      {(overview.auditLogs || []).map((log) => (
                        <li key={log._id} className="py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-neon-navy">
                              {log.eventType}
                            </span>
                            <span className="text-[10px] text-neon-slate">
                              {new Date(log.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-neon-slate">{log.summary}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              )}

              {tab === 'Products, Shipments & Trade Docs' && overview && (
                <div className="space-y-5">
                  <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-neon-navy">
                      Products Publication Control
                    </h2>
                    <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
                      {(overview.products || []).map((p) => (
                        <div
                          key={p._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neon-surface px-3 py-2"
                        >
                          <div>
                            <strong className="text-neon-navy">{p.productName}</strong>{' '}
                            <span className="text-neon-slate">({p.category})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              togglePublication(p._id, p.approvedForPublication)
                            }
                            className="cursor-pointer rounded-lg border border-neon-border bg-white px-2.5 py-1 font-semibold text-neon-navy hover:border-neon-orange"
                          >
                            {p.approvedForPublication ? 'Unpublish' : 'Approve & Publish'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="grid gap-5 lg:grid-cols-2">
                    <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                      <h2 className="text-sm font-bold text-neon-navy">
                        Trade Documents Review
                      </h2>
                      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
                        {(overview.tradeDocuments || []).map((d) => (
                          <div
                            key={d._id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neon-surface px-3 py-2"
                          >
                            <div>
                              <strong className="text-neon-navy">{d.title}</strong>{' '}
                              <span className="text-neon-slate">({d.status})</span>
                            </div>
                            {d.status === 'pending' && (
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => reviewTradeDoc(d._id, 'verified')}
                                  className="cursor-pointer rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white"
                                >
                                  Verify
                                </button>
                                <button
                                  type="button"
                                  onClick={() => reviewTradeDoc(d._id, 'rejected')}
                                  className="cursor-pointer rounded bg-red-600 px-2 py-1 text-[11px] font-semibold text-white"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
                      <h2 className="text-sm font-bold text-neon-navy">
                        Active Shipments Monitor
                      </h2>
                      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
                        {(overview.shipments || []).map((s) => (
                          <div
                            key={s._id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neon-surface px-3 py-2"
                          >
                            <span>
                              <strong className="text-neon-navy">
                                {s.shipmentReference}
                              </strong>{' '}
                              · {s.originLocation} &rarr; {s.destinationLocation}
                            </span>
                            <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-neon-navy ring-1 ring-neon-border">
                              {s.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {tab === 'Bulk CSV Import' && (
                <form
                  onSubmit={handleCsvImport}
                  className="space-y-3 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs"
                >
                  <h2 className="text-sm font-bold text-neon-navy">
                    Bulk Category CSV Import (Duplicate-Safe)
                  </h2>
                  <p className="text-xs text-neon-slate">
                    Format: <code>name,slug,description</code>. Duplicate slugs and invalid rows are safely skipped and reported.
                  </p>
                  <textarea
                    rows={5}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    className="w-full rounded-lg border border-neon-border p-3 font-mono text-xs text-neon-navy outline-none focus:border-neon-orange"
                  />
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import Categories CSV
                  </button>
                  {importSummary && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                      Inserted: <strong>{importSummary.inserted}</strong> · Skipped duplicates:{' '}
                      <strong>{importSummary.skippedDuplicates}</strong> · Invalid rows:{' '}
                      <strong>{importSummary.invalidRows}</strong>
                    </div>
                  )}
                </form>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
