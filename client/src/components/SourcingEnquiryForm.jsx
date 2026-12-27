import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  X,
} from 'lucide-react';
import { submitEnquiryApi } from '../services/marketplaceService';
import { DELIVERY_LOCATIONS } from '../data/navigationData';

const ENQUIRY_TITLES = {
  export: 'Request Export Enquiry',
  import: 'Import Sourcing Enquiry',
  sourcing: 'Global Sourcing Enquiry',
  general: 'Business Enquiry',
};

function SourcingEnquiryForm({
  isOpen,
  onClose,
  enquiryType = 'sourcing',
  initialProductName = '',
  initialProductSlug = '',
  initialProductId = '',
  initialSupplierName = '',
  initialSupplierId = '',
  initialDestination = '',
  user = null,
  onOpenAuth,
}) {
  const [formData, setFormData] = useState({
    buyerName: user?.name || '',
    buyerEmail: user?.email || '',
    buyerCompany: '',
    buyerPhone: '',
    enquiryType,
    productName: initialProductName,
    supplierName: initialSupplierName,
    quantity: '',
    unit: 'Units',
    destinationMarket: initialDestination || 'United Arab Emirates',
    additionalRequirements: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [savedEnquiry, setSavedEnquiry] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSavedEnquiry(null);
      setFormData({
        buyerName: user?.name || '',
        buyerEmail: user?.email || '',
        buyerCompany: '',
        buyerPhone: '',
        enquiryType: enquiryType || 'sourcing',
        productName: initialProductName || '',
        supplierName: initialSupplierName || '',
        quantity: '',
        unit: 'Units',
        destinationMarket: initialDestination || 'United Arab Emirates',
        additionalRequirements: '',
      });
    }
  }, [
    isOpen,
    enquiryType,
    initialProductName,
    initialSupplierName,
    initialDestination,
    user,
  ]);

  if (!isOpen) return null;

  const isBuyer = user?.role === 'buyer';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await submitEnquiryApi({
        ...formData,
        productId: initialProductId || undefined,
        productSlug: initialProductSlug || undefined,
        supplierId: initialSupplierId || undefined,
      });
      setSavedEnquiry(res.enquiry || { enquiryType: formData.enquiryType });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Unable to submit enquiry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neon-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sourcing-enquiry-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-neon-border bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close enquiry form"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neon-orange/10 text-neon-orange">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="sourcing-enquiry-title"
              className="text-lg font-bold text-neon-navy"
            >
              {ENQUIRY_TITLES[formData.enquiryType] || 'Business Enquiry'}
            </h2>
            <p className="text-xs text-neon-slate">
              Validated and persisted via{' '}
              <code className="rounded bg-neon-muted px-1 py-0.5 text-neon-navy">
                POST /api/enquiries
              </code>
            </p>
          </div>
        </div>

        {!isBuyer ? (
          <div className="mt-6 rounded-xl border border-neon-border bg-neon-surface p-5 text-center">
            <Lock className="mx-auto h-9 w-9 text-neon-orange" />
            <h3 className="mt-3 text-base font-bold text-neon-navy">
              Buyer Account Required
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neon-slate">
              {user
                ? `You are signed in as a ${user.role}. Only buyer accounts can submit sourcing enquiries.`
                : 'Sign in with a buyer account to submit enquiries and track supplier responses.'}
            </p>
            <div className="mt-4 flex justify-center gap-2">
              {!user && onOpenAuth && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth('signin');
                  }}
                  className="cursor-pointer rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
                >
                  Sign In as Buyer
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-neon-border bg-white px-4 py-2 text-xs font-semibold text-neon-navy hover:bg-neon-muted"
              >
                Close
              </button>
            </div>
          </div>
        ) : savedEnquiry ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="mt-3 text-base font-bold text-neon-navy">
              Enquiry Saved Successfully
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neon-slate">
              Your {formData.enquiryType} enquiry has been recorded in MongoDB
              with status{' '}
              <span className="font-semibold text-neon-navy">
                {savedEnquiry.status || 'pending'}
              </span>
              .
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Link
                to="/enquiries"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
              >
                View My Enquiries
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg bg-neon-navy px-5 py-2 text-xs font-semibold text-white hover:bg-neon-navy-light"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Your Name *
                </label>
                <input
                  type="text"
                  name="buyerName"
                  required
                  value={formData.buyerName}
                  onChange={handleChange}
                  placeholder="Aarav Mehta"
                  className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Business Email *
                </label>
                <input
                  type="email"
                  name="buyerEmail"
                  required
                  value={formData.buyerEmail}
                  onChange={handleChange}
                  placeholder="buyer@company.com"
                  className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Company Name
                </label>
                <input
                  type="text"
                  name="buyerCompany"
                  value={formData.buyerCompany}
                  onChange={handleChange}
                  placeholder="Global Trade Corp"
                  className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Enquiry Type *
                </label>
                <select
                  name="enquiryType"
                  value={formData.enquiryType}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                >
                  <option value="export">Export Enquiry</option>
                  <option value="import">Import Enquiry</option>
                  <option value="sourcing">Sourcing Enquiry</option>
                  <option value="general">General Business Enquiry</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Product / Subject
                </label>
                <input
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleChange}
                  placeholder="Product name or category"
                  className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Supplier (Optional)
                </label>
                <input
                  type="text"
                  name="supplierName"
                  value={formData.supplierName}
                  onChange={handleChange}
                  placeholder="Target supplier"
                  className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="100"
                  className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Unit
                </label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                >
                  <option>Units</option>
                  <option>Pieces</option>
                  <option>Sets</option>
                  <option>Metric Tons</option>
                  <option>Containers</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Destination Market
                </label>
                <select
                  name="destinationMarket"
                  value={formData.destinationMarket}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                >
                  {DELIVERY_LOCATIONS.map((loc) => (
                    <option key={loc.code} value={loc.label}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neon-navy">
                Additional Requirements / Incoterms
              </label>
              <textarea
                name="additionalRequirements"
                rows={3}
                value={formData.additionalRequirements}
                onChange={handleChange}
                placeholder="Target delivery port, packaging, inspection, or payment terms..."
                className="w-full rounded-lg border border-neon-border px-3 py-2 text-sm text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-neon-border px-4 py-2 text-xs font-semibold text-neon-navy hover:bg-neon-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-5 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default SourcingEnquiryForm;
