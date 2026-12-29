import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { FileSpreadsheet, MessageSquare } from 'lucide-react';
import api from '../services/api';
import EnquiryMessages from '../components/EnquiryMessages';
import EnquiryQuotations from '../components/EnquiryQuotations';

const box = 'rounded-xl border border-neon-border bg-white p-4 shadow-2xs';
const field = 'rounded-lg border border-neon-border bg-white px-3 py-2 text-sm';
const button = 'cursor-pointer rounded-lg border border-neon-border bg-white px-3 py-2 text-sm font-semibold transition-colors hover:bg-neon-muted disabled:opacity-50';
const message = (err) => err.response?.data?.message || 'Something went wrong. Try again.';
const when = (date) => new Date(date).toLocaleString();

function EnquiryCard({ enquiry, isSupplier, currentUserId, onChange, onClearUnread }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showQuotations, setShowQuotations] = useState(false);
  const { _id, status, unreadCount = 0 } = enquiry;

  async function run(action) {
    setBusy(true);
    const ok = await onChange(action);
    setBusy(false);
    return ok;
  }

  async function send(event) {
    event.preventDefault();
    if (await run(() => api.post(`/my-enquiries/${_id}/respond`, { message: reply }))) setReply('');
  }

  const setStatus = (next) => run(() => api.patch(`/my-enquiries/${_id}/status`, { status: next }));
  const handleRead = useCallback(() => onClearUnread(_id), [_id, onClearUnread]);

  return (
    <article className={`${box} space-y-2.5 break-words text-sm`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-neon-navy">
          {enquiry.productName || 'General enquiry'} ·{' '}
          <span className="capitalize text-neon-orange-dark">{status}</span>
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQuotations((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-neon-surface px-3 py-1.5 text-xs font-semibold text-neon-navy transition-colors hover:border-neon-orange hover:text-neon-orange-dark"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-neon-orange" />
            <span>{showQuotations ? 'Hide Quotes' : 'Quotations'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMessages((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-neon-surface px-3 py-1.5 text-xs font-semibold text-neon-navy transition-colors hover:border-neon-orange hover:text-neon-orange-dark"
          >
            <MessageSquare className="h-3.5 w-3.5 text-neon-orange" />
            <span>{showMessages ? 'Hide Messages' : 'Messages'}</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-neon-orange px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <p className="text-xs text-neon-slate">
        {isSupplier ? `From ${enquiry.buyerName} (${enquiry.buyerEmail})` : `To ${enquiry.supplierName || 'NEON sourcing'}`} · {when(enquiry.createdAt)}
      </p>
      <p className="text-xs text-neon-navy">
        {enquiry.quantity ? `${enquiry.quantity} ${enquiry.unit}` : 'Quantity not given'}
        {enquiry.destinationMarket && ` to ${enquiry.destinationMarket}`}
      </p>
      {enquiry.additionalRequirements && <p className="text-xs text-neon-slate">{enquiry.additionalRequirements}</p>}

      {(enquiry.responses || []).map((r) => (
        <div key={r.at} className="rounded-lg bg-neon-muted p-3">
          <p className="text-xs text-neon-navy">{r.message}</p>
          <p className="mt-1 text-[11px] text-neon-slate">Supplier reply · {when(r.at)}</p>
        </div>
      ))}

      {enquiry.history?.length > 0 && (
        <p className="text-xs text-neon-slate">History: {enquiry.history.map((h) => `${h.status} (${when(h.at)})`).join(', ')}</p>
      )}

      {isSupplier && ['pending', 'responded'].includes(status) && (
        <form onSubmit={send} className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neon-navy">Official Reply</span>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const res = await api.post('/ai/enquiry-assist', {
                    mode: 'reply',
                    productName: enquiry.productName,
                    quantity: enquiry.quantity,
                    unit: enquiry.unit,
                    destinationMarket: enquiry.destinationMarket,
                    currentText: reply,
                  });
                  if (res.data.draft) setReply(res.data.draft);
                } finally {
                  setBusy(false);
                }
              }}
              className="cursor-pointer text-xs font-semibold text-neon-orange-dark hover:underline disabled:opacity-50"
            >
              Draft Reply with AI
            </button>
          </div>
          <textarea aria-label="Your reply" required maxLength={3000} rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write an official supplier quotation / reply..." className={`${field} w-full`} />
          <button type="submit" disabled={busy} className={button}>Send reply</button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {!isSupplier && status === 'responded' && <button type="button" disabled={busy} className={button} onClick={() => setStatus('accepted')}>Accept reply</button>}
        {!isSupplier && ['responded', 'accepted'].includes(status) && enquiry.supplierId && (
          <Link
            to={`/orders?enquiryId=${_id}`}
            className="inline-flex items-center rounded-lg bg-neon-orange px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-neon-orange-dark"
          >
            Initiate Order Request
          </Link>
        )}
        {status !== 'closed' && <button type="button" disabled={busy} className={button} onClick={() => setStatus('closed')}>Close enquiry</button>}
      </div>

      {showQuotations && (
        <EnquiryQuotations
          enquiryId={_id}
          defaultQty={enquiry.quantity}
          defaultUnit={enquiry.unit}
          isSupplier={isSupplier}
        />
      )}

      {showMessages && (
        <EnquiryMessages
          enquiryId={_id}
          currentUserId={currentUserId}
          isClosed={status === 'closed'}
          onRead={handleRead}
        />
      )}
    </article>
  );
}

function EnquiryList({ isSupplier, currentUserId }) {
  const [enquiries, setEnquiries] = useState(null);
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api.get('/my-enquiries', { params: { status, sort } })
      .then((res) => !cancelled && setEnquiries(res.data.enquiries))
      .catch((err) => !cancelled && setNotice(message(err)));
    return () => {
      cancelled = true;
    };
  }, [status, sort, version]);

  const clearUnread = useCallback((id) => {
    setEnquiries((prev) =>
      prev
        ? prev.map((e) => (e._id === id ? { ...e, unreadCount: 0 } : e))
        : prev
    );
  }, []);

  async function change(action) {
    setNotice('');
    let ok = true;
    try {
      await action();
      setNotice('Updated.');
    } catch (err) {
      setNotice(message(err));
      ok = false;
    }
    setVersion((v) => v + 1);
    return ok;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <select aria-label="Status" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['pending', 'responded', 'accepted', 'closed'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Sort" className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <button type="button" className={button} onClick={() => setVersion((v) => v + 1)}>Refresh</button>
      </div>
      {notice && <p role="status" className="text-sm font-semibold text-neon-navy">{notice}</p>}
      {!enquiries && !notice && <p className="text-sm text-neon-slate">Loading…</p>}
      {enquiries?.length === 0 && <p className="text-sm text-neon-slate">No enquiries found.</p>}
      {enquiries?.map((e) => (
        <EnquiryCard
          key={e._id}
          enquiry={e}
          isSupplier={isSupplier}
          currentUserId={currentUserId}
          onChange={change}
          onClearUnread={clearUnread}
        />
      ))}
    </div>
  );
}

export default function EnquiriesPage() {
  const { user } = useOutletContext();
  const allowed = user && user.role !== 'admin';

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold text-neon-navy">
        {user?.role === 'supplier' ? 'Received enquiries' : 'My enquiries'}
      </h1>
      {allowed ? (
        <EnquiryList
          key={user.id}
          isSupplier={user.role === 'supplier'}
          currentUserId={user.id}
        />
      ) : (
        <p className="text-sm text-neon-slate">
          Sign in as a buyer or supplier to see enquiries.
        </p>
      )}
    </div>
  );
}
