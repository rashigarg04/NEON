import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { BarChart3, Clock, Download, Loader2 } from 'lucide-react';
import api from '../services/api';
import AnalyticsBarChart from '../components/AnalyticsBarChart';

const RANGES = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'All time', value: 'all' },
];

const METRIC_LABELS = {
  totalEnquiries: 'Total Enquiries',
  pendingEnquiries: 'Pending Enquiries',
  respondedEnquiries: 'Responded Enquiries',
  acceptedEnquiries: 'Accepted Enquiries',
  totalOrders: 'Total Orders',
  activeOrders: 'Active Orders',
  totalProducts: 'Listed Products',
  activeProducts: 'Published Products',
};

export default function AnalyticsPage() {
  const { user } = useOutletContext();
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exportNotice, setExportNotice] = useState('');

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

  const isBuyerOrSupplier =
    user && (user.role === 'buyer' || user.role === 'supplier');

  useEffect(() => {
    if (!isBuyerOrSupplier) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    const endpoint =
      user.role === 'supplier' ? '/analytics/supplier' : '/analytics/buyer';

    api
      .get(endpoint, { params: { range } })
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Unable to load analytics.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isBuyerOrSupplier, user?.role, range]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-neon-navy">
            <BarChart3 className="h-6 w-6 text-neon-orange" />
            {user?.role === 'supplier'
              ? 'Supplier Analytics Dashboard'
              : 'Buyer Analytics Dashboard'}
          </h1>
          <p className="mt-1 text-xs text-neon-slate">
            Live marketplace metrics calculated from your MongoDB records.
          </p>
        </div>

        {isBuyerOrSupplier && (
          <select
            aria-label="Analytics date range"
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
        )}
      </div>

      {!isBuyerOrSupplier ? (
        <p className="rounded-xl border border-neon-border bg-white p-5 text-sm text-neon-slate">
          Sign in as a buyer or supplier to view your analytics dashboard.
        </p>
      ) : loading ? (
        <div className="flex items-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Loading analytics...
        </div>
      ) : error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {error}
        </p>
      ) : data ? (
        <>
          {data.role === 'supplier' && !data.hasSupplierProfile && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              Complete your company profile under{' '}
              <Link to="/verification" className="font-bold underline">
                Verification
              </Link>{' '}
              to start tracking supplier product and enquiry performance.
            </p>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Object.entries(data.summary || {}).map(([key, value]) => (
              <div
                key={key}
                className="rounded-2xl border border-neon-border bg-white p-4 shadow-2xs"
              >
                <p className="text-2xl font-extrabold text-neon-navy">
                  {value}
                </p>
                <p className="mt-1 text-xs font-medium text-neon-slate">
                  {METRIC_LABELS[key] || key}
                </p>
              </div>
            ))}
          </div>

          {/* Visual Charts */}
          <div className="grid gap-5 md:grid-cols-2">
            <AnalyticsBarChart
              title="Enquiry Status Breakdown"
              items={data.charts?.enquiryBreakdown || []}
              emptyText="No enquiries in this date range."
            />
            <AnalyticsBarChart
              title="Order Status Breakdown"
              items={data.charts?.orderBreakdown || []}
              emptyText="No orders in this date range."
            />
          </div>

          {/* CSV Report Exports */}
          <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-neon-navy">
                  Export Activity Reports (CSV)
                </h2>
                <p className="text-xs text-neon-slate">
                  Download your scoped records for the selected date range ({range}).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadCsv('enquiries')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-neon-surface px-3 py-2 text-xs font-semibold text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
                >
                  <Download className="h-3.5 w-3.5 text-neon-orange" />
                  Enquiries CSV
                </button>
                <button
                  type="button"
                  onClick={() => downloadCsv('orders')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-neon-surface px-3 py-2 text-xs font-semibold text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
                >
                  <Download className="h-3.5 w-3.5 text-neon-orange" />
                  Orders CSV
                </button>
                {user?.role === 'supplier' && (
                  <button
                    type="button"
                    onClick={() => downloadCsv('products')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-neon-surface px-3 py-2 text-xs font-semibold text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
                  >
                    <Download className="h-3.5 w-3.5 text-neon-orange" />
                    Products CSV
                  </button>
                )}
              </div>
            </div>
            {exportNotice && (
              <p role="status" className="mt-2 text-xs font-semibold text-neon-navy">
                {exportNotice}
              </p>
            )}
          </section>

          {data.role === 'supplier' && (
            <AnalyticsBarChart
              title="Product Performance (Views & Enquiries)"
              items={data.charts?.topProducts || []}
              emptyText="No products listed yet."
            />
          )}

          {/* Recent Activity */}
          <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
            <h2 className="flex items-center gap-2 text-sm font-bold text-neon-navy">
              <Clock className="h-4 w-4 text-neon-orange" />
              Recent Activity
            </h2>
            {data.recentActivity?.length === 0 ? (
              <p className="mt-3 text-xs text-neon-slate">
                No recent marketplace activity recorded.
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
                      <Link
                        to={item.link}
                        className="font-medium text-neon-navy hover:text-neon-orange-dark hover:underline"
                      >
                        {item.title}
                      </Link>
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
      ) : null}
    </div>
  );
}
