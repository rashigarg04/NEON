import { useEffect, useState } from 'react';
import { Building2, Info, Loader2 } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import SupplierCard from './SupplierCard';
import { fetchSuppliersApi } from '../services/marketplaceService';

function VerifiedSuppliers({ onViewProfile, onEnquire }) {
  const [suppliers, setSuppliers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchSuppliersApi({
          verificationStatus: statusFilter,
        });
        if (!cancelled) {
          setSuppliers(res.suppliers || []);
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load suppliers.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  return (
    <section
      id="verified-suppliers"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 09 · Supplier Directory"
        icon={Building2}
        title="Manufacturers & Suppliers"
        description="Browse registered manufacturers and export suppliers. Verification status is read directly from database records."
        badgeText={`${suppliers.length} profiles`}
      />

      {/* Verification Status Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { label: 'All Suppliers', value: '' },
          { label: 'Verified Only', value: 'verified' },
          { label: 'Verification Pending', value: 'pending' },
          { label: 'Unverified', value: 'unverified' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === tab.value
                ? 'bg-neon-navy text-white'
                : 'border border-neon-border bg-neon-surface text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && !loading && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Loading supplier directory...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : suppliers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-neon-surface px-6 py-10 text-center text-xs text-neon-slate">
          No suppliers currently match the selected verification status.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((supplier) => (
            <SupplierCard
              key={supplier.id}
              supplier={supplier}
              onViewProfile={onViewProfile}
              onEnquire={onEnquire}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default VerifiedSuppliers;
