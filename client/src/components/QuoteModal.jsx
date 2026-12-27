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
import { DELIVERY_LOCATIONS } from '../data/navigationData';
import { submitEnquiryApi } from '../services/marketplaceService';
import api from '../services/api';

function QuoteModal({
  isOpen,
  onClose,
  initialProduct = '',
  user = null,
  onOpenAuth,
}) {
  const [formData, setFormData] = useState({
    buyerName: user?.name || '',
    buyerEmail: user?.email || '',
    product: initialProduct,
    quantity: '',
    unit: 'Units',
    destination: 'India',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [aiAssisting, setAiAssisting] = useState(false);
  const [missingHints, setMissingHints] = useState([]);
  const [error, setError] = useState(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSubmittedEnquiry(null);
      setFormData((prev) => ({
        ...prev,
        buyerName: user?.name || prev.buyerName || '',
        buyerEmail: user?.email || prev.buyerEmail || '',
        product: initialProduct || '',
      }));
    }
  }, [isOpen, initialProduct, user]);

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
        buyerName: formData.buyerName,
        buyerEmail: formData.buyerEmail,
        productName: formData.product,
        quantity: formData.quantity,
        unit: formData.unit,
        destinationMarket: formData.destination,
        additionalRequirements: formData.details,
        enquiryType: 'sourcing',
      });
      setSubmittedEnquiry(res.enquiry || { status: 'pending' });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Unable to submit quote request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedEnquiry(null);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neon-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-neon-border bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close quote modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neon-orange/10 text-neon-orange">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="rfq-modal-title"
              className="text-lg font-bold text-neon-navy"
            >
              Request a Quote (RFQ)
            </h2>
            <p className="text-xs text-neon-slate">
              Submit a formal sourcing enquiry to NEON suppliers.
            </p>
          </div>
        </div>

        {!isBuyer ? (
          <div className="mt-6 rounded-xl border border-neon-border bg-neon-surface p-5 text-center">
            <Lock className="mx-auto h-9 w-9 text-neon-orange" />
            <h3 className="mt-3 text-base font-semibold text-neon-navy">
              Buyer Account Required
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neon-slate">
              {user
                ? `You are currently signed in as a ${user.role}. Only buyer accounts can submit product enquiries.`
                : 'Sign in with a buyer account to submit and track your quote requests.'}
            </p>
            <div className="mt-4 flex justify-center gap-2">
              {!user && onOpenAuth && (
                <button
                  type="button"
                  onClick={() => {
                    handleResetAndClose();
                    onOpenAuth('signin');
                  }}
                  className="cursor-pointer rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
                >
                  Sign In as Buyer
                </button>
              )}
              <button
                type="button"
                onClick={handleResetAndClose}
                className="cursor-pointer rounded-lg border border-neon-border bg-white px-4 py-2 text-xs font-semibold text-neon-navy hover:bg-neon-muted"
              >
                Close
              </button>
            </div>
          </div>
        ) : submittedEnquiry ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="mt-3 text-base font-semibold text-neon-navy">
              Quote Request Submitted
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neon-slate">
              Your quote request for{' '}
              <span className="font-semibold text-neon-navy">
                {formData.product || 'your product'}
              </span>{' '}
              has been saved with status{' '}
              <span className="font-semibold text-neon-navy">
                {submittedEnquiry.status || 'pending'}
              </span>
              .
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Link
                to="/enquiries"
                onClick={handleResetAndClose}
                className="inline-flex items-center justify-center rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
              >
                View My Enquiries
              </Link>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="cursor-pointer rounded-lg bg-neon-navy px-4 py-2 text-xs font-semibold text-white hover:bg-neon-navy-light"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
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
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neon-navy">
                Product or Category *
              </label>
              <input
                type="text"
                name="product"
                required
                value={formData.product}
                onChange={handleChange}
                placeholder="e.g., Industrial Hydraulic Pump"
                className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Estimated Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  name="quantity"
                  required
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="500"
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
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
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                >
                  <option>Units</option>
                  <option>Pieces</option>
                  <option>Kilograms</option>
                  <option>Metric Tons</option>
                  <option>Containers (20ft)</option>
                  <option>Containers (40ft)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Destination Country *
                </label>
                <select
                  name="destination"
                  required
                  value={formData.destination}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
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
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-neon-navy">
                  Technical Specifications / Incoterms
                </label>
                <button
                  type="button"
                  disabled={aiAssisting}
                  onClick={async () => {
                    setAiAssisting(true);
                    setError(null);
                    try {
                      const res = await api.post('/ai/enquiry-assist', {
                        mode: 'enquiry',
                        productName: formData.product,
                        quantity: formData.quantity,
                        unit: formData.unit,
                        destinationMarket: formData.destination,
                        currentText: formData.details,
                      });
                      setFormData((prev) => ({
                        ...prev,
                        details: res.data.draft || prev.details,
                      }));
                      setMissingHints(res.data.missingFields || []);
                    } catch (err) {
                      setError(
                        err.response?.data?.message ||
                          'Unable to generate enquiry draft.'
                      );
                    } finally {
                      setAiAssisting(false);
                    }
                  }}
                  className="cursor-pointer text-[11px] font-semibold text-neon-orange-dark hover:underline disabled:opacity-50"
                >
                  {aiAssisting ? 'Drafting...' : 'Draft / Improve with AI'}
                </button>
              </div>
              <textarea
                name="details"
                rows={3}
                value={formData.details}
                onChange={handleChange}
                placeholder="Certifications (ISO/CE), FOB/CIF preference, packaging requirements..."
                className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
              />
              {missingHints.length > 0 && (
                <p className="mt-1 text-[11px] text-neon-slate">
                  Suggested details to include: {missingHints.join(', ')}.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="cursor-pointer rounded-lg border border-neon-border px-4 py-2 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? 'Submitting...' : 'Submit Quote Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default QuoteModal;
