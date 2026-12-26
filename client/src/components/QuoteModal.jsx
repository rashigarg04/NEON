import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, X } from 'lucide-react';
import { DELIVERY_LOCATIONS } from '../data/navigationData';

function QuoteModal({ isOpen, onClose, initialProduct = '' }) {
  const [formData, setFormData] = useState({
    product: initialProduct,
    quantity: '',
    unit: 'Units',
    destination: 'India',
    email: '',
    details: '',
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setFormData((prev) => ({ ...prev, product: initialProduct || '' }));
    }
  }, [isOpen, initialProduct]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setFormData({
      product: '',
      quantity: '',
      unit: 'Units',
      destination: 'India',
      email: '',
      details: '',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neon-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-neon-border bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close quote modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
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
              Share sourcing specs for verified international suppliers.
            </p>
          </div>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="mt-3 text-base font-semibold text-neon-navy">
              RFQ Draft Captured
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neon-slate">
              Your quote request for{' '}
              <span className="font-semibold text-neon-navy">
                {formData.product || 'your product'}
              </span>{' '}
              is validated on the frontend. Backend RFQ submission will be wired
              in the API integration phase.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-lg bg-neon-navy px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-navy-light"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2.5 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2.5 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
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
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2.5 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                >
                  <option>Units</option>
                  <option>Pieces</option>
                  <option>Kilograms</option>
                  <option>Metric Tons</option>
                  <option>Containers (20ft)</option>
                  <option>Containers (40ft)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Destination Country
                </label>
                <select
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2.5 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                >
                  {DELIVERY_LOCATIONS.map((loc) => (
                    <option key={loc.code} value={loc.label}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neon-navy">
                  Business Email *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="procurement@company.com"
                  className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2.5 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neon-navy">
                Technical Specifications / Incoterms
              </label>
              <textarea
                name="details"
                rows={3}
                value={formData.details}
                onChange={handleChange}
                placeholder="Certifications (ISO/CE), FOB/CIF preference, packaging requirements..."
                className="w-full rounded-lg border border-neon-border bg-white px-3.5 py-2 text-sm text-neon-navy outline-none transition focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
              />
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
                className="cursor-pointer rounded-lg bg-neon-orange px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark"
              >
                Submit Quote Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default QuoteModal;
