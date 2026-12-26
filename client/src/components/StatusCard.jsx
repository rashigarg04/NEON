import { Activity, AlertCircle, CheckCircle2, Database, RefreshCw } from 'lucide-react';

function StatusCard({ data, loading, error, onRetry }) {
  const isHealthy = Boolean(data?.success && data?.status === 'ok');
  const dbStatus = data?.database?.status || 'unknown';
  const isDbConnected = dbStatus === 'connected';

  return (
    <section className="rounded-xl border border-neon-border bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neon-border pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-muted text-neon-navy">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-neon-navy">
              Backend API Connectivity
            </h2>
            <p className="text-xs text-neon-slate">
              Live status from <code className="rounded bg-neon-muted px-1.5 py-0.5 text-neon-navy">GET /api/health</code>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-neon-orange px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Checking...' : 'Re-check'}
        </button>
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex items-center gap-3 rounded-lg bg-neon-muted px-4 py-4 text-sm text-neon-slate">
            <RefreshCw className="h-4 w-4 animate-spin text-neon-orange" />
            Connecting to the NEON Express server...
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">API Unreachable</p>
              <p className="mt-1 text-xs text-red-700">{error}</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-neon-border bg-neon-surface p-4">
              <div className="flex items-center justify-between text-xs font-medium text-neon-slate">
                <span>API Server</span>
                <CheckCircle2
                  className={`h-4 w-4 ${isHealthy ? 'text-emerald-600' : 'text-amber-600'}`}
                />
              </div>
              <p className="mt-2 text-sm font-semibold text-neon-navy capitalize">
                {data.status}
              </p>
            </div>

            <div className="rounded-lg border border-neon-border bg-neon-surface p-4">
              <div className="flex items-center justify-between text-xs font-medium text-neon-slate">
                <span>Database</span>
                <Database
                  className={`h-4 w-4 ${isDbConnected ? 'text-emerald-600' : 'text-amber-600'}`}
                />
              </div>
              <p className="mt-2 text-sm font-semibold text-neon-navy capitalize">
                {dbStatus}
              </p>
            </div>

            <div className="rounded-lg border border-neon-border bg-neon-surface p-4">
              <p className="text-xs font-medium text-neon-slate">Environment</p>
              <p className="mt-2 text-sm font-semibold text-neon-navy capitalize">
                {data.environment}
              </p>
            </div>

            <div className="rounded-lg border border-neon-border bg-neon-surface p-4">
              <p className="text-xs font-medium text-neon-slate">Uptime</p>
              <p className="mt-2 text-sm font-semibold text-neon-navy">
                {data.uptimeSeconds}s
              </p>
            </div>
          </div>
        )}
      </div>

      {data && !loading && (
        <p className="mt-4 text-xs text-neon-slate">
          Service: <span className="font-medium text-neon-navy">{data.service}</span>{' '}
          &bull; Last checked: {new Date(data.timestamp).toLocaleString()}
        </p>
      )}
    </section>
  );
}

export default StatusCard;
