import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  MapPin,
} from 'lucide-react';

const STATUS_CONFIG = {
  verified: {
    label: 'Verified Business',
    classes: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Icon: CheckCircle2,
  },
  pending: {
    label: 'Verification Pending',
    classes: 'border-amber-200 bg-amber-50 text-amber-800',
    Icon: Clock,
  },
  unverified: {
    label: 'Unverified',
    classes: 'border-slate-200 bg-neon-muted text-neon-slate',
    Icon: AlertCircle,
  },
};

function SupplierCard({ supplier, onViewProfile, onEnquire }) {
  const isActuallyVerified =
    supplier.verificationStatus === 'verified' &&
    Boolean(supplier.verificationEvidence);
  const effectiveStatus = isActuallyVerified
    ? 'verified'
    : supplier.verificationStatus === 'pending'
      ? 'pending'
      : 'unverified';
  const statusMeta = STATUS_CONFIG[effectiveStatus];
  const StatusIcon = statusMeta.Icon;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-neon-border bg-white p-5 shadow-2xs transition-all hover:border-slate-300 hover:shadow-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neon-navy text-neon-orange">
          <Building2 className="h-5 w-5" />
        </div>

        <div className="flex flex-wrap justify-end gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusMeta.classes}`}
          >
            <StatusIcon className="h-3 w-3" />
            {statusMeta.label}
          </span>
          {supplier.isDemoData && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
              Demo
            </span>
          )}
        </div>
      </div>

      <h3 className="mt-4 text-sm font-bold text-neon-navy">
        {supplier.companyName}
      </h3>

      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-neon-slate">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-neon-orange" />
        <span>
          {supplier.city
            ? `${supplier.city}, ${supplier.countryOfOperation}`
            : supplier.countryOfOperation}
        </span>
      </p>

      <p className="mt-2.5 line-clamp-2 flex-1 text-xs leading-relaxed text-neon-slate">
        {supplier.profileDescription}
      </p>

      {/* Capabilities Preview */}
      {supplier.manufacturingCapabilities?.length > 0 && (
        <div className="mt-3.5 border-t border-neon-border pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neon-slate">
            Capabilities
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {supplier.manufacturingCapabilities.slice(0, 2).map((cap) => (
              <span
                key={cap}
                className="rounded-md bg-neon-surface px-2 py-0.5 text-[11px] font-medium text-neon-navy ring-1 ring-neon-border"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onViewProfile(supplier)}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-neon-border px-3 py-2 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
        >
          <Eye className="h-3.5 w-3.5" />
          View Profile
        </button>
        <button
          type="button"
          onClick={() => onEnquire(supplier)}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neon-orange px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark"
        >
          <FileText className="h-3.5 w-3.5" />
          Enquire
        </button>
      </div>
    </article>
  );
}

export default SupplierCard;
