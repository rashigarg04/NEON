import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, FileSpreadsheet, Loader2, X } from 'lucide-react';
import api from '../services/api';

const STATUS_BADGE = {
  'Pending Review': 'border-amber-200 bg-amber-50 text-amber-800',
  Accepted: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
  Revised: 'border-blue-200 bg-blue-50 text-blue-800',
  Expired: 'border-slate-200 bg-neon-muted text-neon-slate',
};

export default function EnquiryQuotations({
  enquiryId,
  defaultQty,
  defaultUnit,
  isSupplier,
}) {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [revisingId, setRevisingId] = useState(null);

  const [form, setForm] = useState({
    quotedUnitPrice: '',
    currency: 'USD',
    minimumOrderQuantity: defaultQty || '1',
    proposedQuantity: defaultQty || '1',
    unit: defaultUnit || 'Units',
    validUntil: '',
    terms: '',
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/quotations/enquiry/${enquiryId}`)
      .then((res) => {
        if (!cancelled) setQuotations(res.data.quotations || []);
      })
      .catch(() => {
        if (!cancelled) setQuotations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enquiryId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      if (revisingId) {
        const res = await api.patch(`/quotations/${revisingId}/revise`, form);
        setQuotations((prev) =>
          prev.map((q) => (q._id === revisingId ? res.data.quotation : q))
        );
        setRevisingId(null);
        setNotice(res.data.message || 'Quotation revised.');
      } else {
        const res = await api.post(`/quotations/enquiry/${enquiryId}`, form);
        setQuotations((prev) => [res.data.quotation, ...prev]);
        setNotice('Quotation submitted.');
      }
    } catch (err) {
      setNotice(
        err.response?.data?.message || 'Unable to submit quotation.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleRespond(quotationId, decision) {
    setBusy(true);
    setNotice('');
    try {
      const res = await api.patch(`/quotations/${quotationId}/respond`, {
        decision,
      });
      setQuotations((prev) =>
        prev.map((q) => (q._id === quotationId ? res.data.quotation : q))
      );
      setNotice(res.data.message || 'Updated.');
    } catch (err) {
      setNotice(
        err.response?.data?.message || 'Unable to update quotation.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-neon-border bg-neon-surface p-3.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-neon-navy">
          <FileSpreadsheet className="h-4 w-4 text-neon-orange" />
          Formal Quotations &amp; Negotiation ({quotations.length})
        </span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-2 text-neon-slate">
          <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
          Loading quotations...
        </div>
      ) : quotations.length === 0 ? (
        <p className="rounded-lg bg-white px-3 py-2.5 text-neon-slate">
          No formal quotations submitted yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {quotations.map((q) => (
            <div
              key={q._id}
              className="space-y-2 rounded-xl border border-neon-border bg-white p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-neon-navy px-2 py-0.5 text-[10px] font-bold text-white">
                    v{q.version}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      STATUS_BADGE[q.status] || STATUS_BADGE['Pending Review']
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
                <span className="text-[11px] text-neon-slate">
                  Valid until {new Date(q.validUntil).toLocaleDateString()}
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <p>
                  Quoted Price:{' '}
                  <strong className="text-neon-navy">
                    {q.currency} {Number(q.quotedUnitPrice).toLocaleString()} /{' '}
                    {q.unit}
                  </strong>
                </p>
                <p>
                  Proposed Qty:{' '}
                  <strong className="text-neon-navy">
                    {q.proposedQuantity} {q.unit}
                  </strong>
                </p>
                <p>
                  MOQ:{' '}
                  <strong className="text-neon-navy">
                    {q.minimumOrderQuantity} {q.unit}
                  </strong>
                </p>
              </div>

              {q.terms && <p className="text-neon-slate">{q.terms}</p>}

              <div className="flex flex-wrap gap-2 pt-1">
                {!isSupplier && q.status === 'Pending Review' && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRespond(q._id, 'accepted')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept Quote
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRespond(q._id, 'rejected')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </>
                )}

                {!isSupplier && q.status === 'Accepted' && (
                  <Link
                    to={`/orders?enquiryId=${enquiryId}&price=${q.quotedUnitPrice}&qty=${q.proposedQuantity}`}
                    className="inline-flex items-center rounded-lg bg-neon-orange px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-neon-orange-dark"
                  >
                    Create Order Request from Quote
                  </Link>
                )}

                {isSupplier && q.status !== 'Accepted' && (
                  <button
                    type="button"
                    onClick={() => {
                      setRevisingId(q._id);
                      setForm({
                        quotedUnitPrice: String(q.quotedUnitPrice),
                        currency: q.currency || 'USD',
                        minimumOrderQuantity: String(q.minimumOrderQuantity),
                        proposedQuantity: String(q.proposedQuantity),
                        unit: q.unit || 'Units',
                        validUntil: q.validUntil
                          ? new Date(q.validUntil).toISOString().slice(0, 10)
                          : '',
                        terms: q.terms || '',
                      });
                    }}
                    className="cursor-pointer rounded-lg border border-neon-border px-3 py-1.5 text-[11px] font-semibold text-neon-navy hover:bg-neon-muted"
                  >
                    Revise Quote
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isSupplier && (
        <form
          onSubmit={handleSubmit}
          className="space-y-2 border-t border-neon-border pt-2.5"
        >
          <p className="font-semibold text-neon-navy">
            {revisingId ? 'Revise Quotation' : 'Submit Formal Quotation'}
          </p>
          <div className="grid gap-2 sm:grid-cols-4">
            <input
              type="number"
              min="0"
              step="any"
              required
              placeholder="Unit Price *"
              value={form.quotedUnitPrice}
              onChange={(e) =>
                setForm((p) => ({ ...p, quotedUnitPrice: e.target.value }))
              }
              className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="number"
              min="1"
              required
              placeholder="MOQ *"
              value={form.minimumOrderQuantity}
              onChange={(e) =>
                setForm((p) => ({ ...p, minimumOrderQuantity: e.target.value }))
              }
              className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="number"
              min="1"
              required
              placeholder="Proposed Qty *"
              value={form.proposedQuantity}
              onChange={(e) =>
                setForm((p) => ({ ...p, proposedQuantity: e.target.value }))
              }
              className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="date"
              required
              aria-label="Quotation valid until"
              value={form.validUntil}
              onChange={(e) =>
                setForm((p) => ({ ...p, validUntil: e.target.value }))
              }
              className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
          <input
            type="text"
            maxLength={2000}
            placeholder="Incoterms, lead time, payment terms (optional)"
            value={form.terms}
            onChange={(e) => setForm((p) => ({ ...p, terms: e.target.value }))}
            className="w-full rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer rounded-lg bg-neon-navy px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neon-navy-light disabled:opacity-50"
            >
              {busy
                ? 'Saving...'
                : revisingId
                  ? 'Save Revision'
                  : 'Submit Quotation'}
            </button>
            {revisingId && (
              <button
                type="button"
                onClick={() => setRevisingId(null)}
                className="cursor-pointer rounded-lg border border-neon-border bg-white px-3 py-1.5 text-xs font-semibold text-neon-navy"
              >
                Cancel Revision
              </button>
            )}
          </div>
        </form>
      )}

      {notice && (
        <p role="status" className="text-[11px] font-semibold text-neon-navy">
          {notice}
        </p>
      )}
    </div>
  );
}
