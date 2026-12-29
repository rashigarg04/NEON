import { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  Package,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import { DELIVERY_LOCATIONS } from '../data/navigationData';
import OrderTradeDocuments from '../components/OrderTradeDocuments';
import OrderShipmentPanel from '../components/OrderShipmentPanel';
import OrderCompliancePanel from '../components/OrderCompliancePanel';

const ORDER_STATUSES = [
  'Requested',
  'Under Review',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const SUPPLIER_NEXT = {
  Requested: ['Under Review', 'Confirmed', 'Cancelled'],
  'Under Review': ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

const STATUS_BADGE = {
  Requested: 'bg-amber-50 text-amber-800 border-amber-200',
  'Under Review': 'bg-blue-50 text-blue-800 border-blue-200',
  Confirmed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Processing: 'bg-orange-50 text-neon-orange-dark border-orange-200',
  Shipped: 'bg-sky-50 text-sky-800 border-sky-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const formatTime = (d) => new Date(d).toLocaleString();

function OrderCard({ order, isSupplier, onUpdateStatus }) {
  const [note, setNote] = useState('');
  const [agreedPrice, setAgreedPrice] = useState(
    order.agreedUnitPrice != null ? String(order.agreedUnitPrice) : ''
  );
  const [busy, setBusy] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [showShipment, setShowShipment] = useState(false);
  const [showCompliance, setShowCompliance] = useState(false);

  const nextStatuses = isSupplier
    ? SUPPLIER_NEXT[order.status] || []
    : ['Requested', 'Under Review'].includes(order.status)
      ? ['Cancelled']
      : [];

  async function trigger(nextStatus) {
    setBusy(true);
    await onUpdateStatus(order._id, {
      status: nextStatus,
      note,
      agreedUnitPrice:
        isSupplier && agreedPrice !== '' ? Number(agreedPrice) : undefined,
    });
    setNote('');
    setBusy(false);
  }

  return (
    <article className="space-y-3 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neon-border pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-neon-slate">
              {order.orderNumber}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                STATUS_BADGE[order.status] || 'bg-neon-muted text-neon-navy'
              }`}
            >
              {order.status}
            </span>
          </div>
          <h2 className="mt-1 text-base font-bold text-neon-navy">
            {order.productName}
          </h2>
          <p className="text-xs text-neon-slate">
            {isSupplier
              ? `Buyer: ${order.buyerName} (${order.buyerEmail})`
              : `Supplier: ${order.supplierName}`}{' '}
            &bull; Requested {formatTime(order.createdAt)}
          </p>
        </div>

        <div className="rounded-xl bg-neon-surface px-3.5 py-2 text-right text-xs">
          <p className="font-bold text-neon-navy">
            {order.requestedQuantity} {order.unit}
          </p>
          <p className="text-neon-slate">To {order.destinationCountry}</p>
        </div>
      </div>

      <div className="grid gap-2 text-xs text-neon-slate sm:grid-cols-2">
        <p>
          Agreed Unit Price:{' '}
          <strong className="text-neon-navy">
            {order.agreedUnitPrice != null
              ? `${order.currency || 'USD'} ${order.agreedUnitPrice.toLocaleString()}`
              : 'Pending agreement'}
          </strong>
        </p>
        <p>
          Settlement:{' '}
          <span className="text-neon-slate">
            Offline / external trade terms (no online payment processed)
          </span>
        </p>
      </div>

      {order.orderNotes && (
        <p className="rounded-lg bg-neon-surface p-3 text-xs text-neon-navy">
          {order.orderNotes}
        </p>
      )}

      {order.shippingAddress && (order.shippingAddress.city || order.shippingAddress.street) && (
        <p className="text-xs text-neon-slate">
          Shipping Address:{' '}
          <strong className="text-neon-navy">
            {[
              order.shippingAddress.street,
              order.shippingAddress.city,
              order.shippingAddress.state,
              order.shippingAddress.postalCode,
              order.shippingAddress.country,
            ]
              .filter(Boolean)
              .join(', ')}
            {order.shippingAddress.phone ? ` · ${order.shippingAddress.phone}` : ''}
          </strong>
        </p>
      )}

      {order.statusHistory?.length > 0 && (
        <div className="border-t border-neon-border pt-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
            Order Progress History
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-neon-slate">
            {order.statusHistory.map((item, idx) => (
              <li key={`${item.status}-${idx}`}>
                <strong className="text-neon-navy">{item.status}</strong>{' '}
                <span>({item.updatedByRole})</span> — {item.note || 'Updated'}{' '}
                &bull; {formatTime(item.at)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {nextStatuses.length > 0 && (
        <div className="space-y-2 border-t border-neon-border pt-3">
          {isSupplier && (
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="number"
                min="0"
                step="any"
                placeholder="Agreed unit price (optional)"
                value={agreedPrice}
                onChange={(e) => setAgreedPrice(e.target.value)}
                className="rounded-lg border border-neon-border px-3 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
              <input
                type="text"
                maxLength={500}
                placeholder="Status update note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="rounded-lg border border-neon-border px-3 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((next) => (
              <button
                key={next}
                type="button"
                disabled={busy}
                onClick={() => trigger(next)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  next === 'Cancelled'
                    ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                    : 'bg-neon-orange text-white hover:bg-neon-orange-dark'
                }`}
              >
                Mark as {next}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2 border-t border-neon-border pt-2.5">
        <div className="flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => setShowDocs((prev) => !prev)}
            className="cursor-pointer text-xs font-semibold text-neon-orange-dark hover:underline"
          >
            {showDocs ? 'Hide Trade Documents' : 'Manage Trade Documents'}
          </button>
          <button
            type="button"
            onClick={() => setShowShipment((prev) => !prev)}
            className="cursor-pointer text-xs font-semibold text-neon-navy hover:underline"
          >
            {showShipment ? 'Hide Shipping & Logistics' : 'Shipping & Logistics'}
          </button>
          <button
            type="button"
            onClick={() => setShowCompliance((prev) => !prev)}
            className="cursor-pointer text-xs font-semibold text-neon-slate hover:underline"
          >
            {showCompliance ? 'Hide Compliance' : 'Customs & Compliance'}
          </button>
        </div>
        {showDocs && <OrderTradeDocuments orderId={order._id} />}
        {showShipment && (
          <OrderShipmentPanel
            orderId={order._id}
            destinationCountry={order.destinationCountry}
            isSupplier={isSupplier}
          />
        )}
        {showCompliance && <OrderCompliancePanel orderId={order._id} />}
      </div>
    </article>
  );
}

export default function OrdersPage() {
  const { user } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const enquiryIdParam = searchParams.get('enquiryId') || '';
  const priceParam = searchParams.get('price') || '';
  const qtyParam = searchParams.get('qty') || '';

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0);

  // New Order Request form (prefilled when linked from an enquiry)
  const [enquiryContext, setEnquiryContext] = useState(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    requestedQuantity: '',
    unit: 'Units',
    agreedUnitPrice: '',
    destinationCountry: 'United Arab Emirates',
    orderNotes: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
  });

  const allowed = user && user.role !== 'admin';
  const isSupplier = user?.role === 'supplier';

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    setLoading(true);
    api
      .get('/orders', { params: { status: statusFilter } })
      .then((res) => {
        if (!cancelled) setOrders(res.data.orders || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setNotice(err.response?.data?.message || 'Unable to load orders.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [allowed, statusFilter, version]);

  useEffect(() => {
    if (!enquiryIdParam || !user || user.role !== 'buyer') {
      setEnquiryContext(null);
      return;
    }
    let cancelled = false;
    api
      .get(`/my-enquiries/${enquiryIdParam}`)
      .then((res) => {
        if (!cancelled && res.data.enquiry) {
          const enq = res.data.enquiry;
          setEnquiryContext(enq);
          setFormData({
            requestedQuantity: qtyParam || (enq.quantity ? String(enq.quantity) : '1'),
            unit: enq.unit || 'Units',
            agreedUnitPrice: priceParam || '',
            destinationCountry: enq.destinationMarket || 'United Arab Emirates',
            orderNotes: enq.additionalRequirements || '',
            street: '',
            city: '',
            state: '',
            postalCode: '',
            phone: '',
          });
        }
      })
      .catch(() => {
        if (!cancelled) setEnquiryContext(null);
      });
    return () => {
      cancelled = true;
    };
  }, [enquiryIdParam, priceParam, qtyParam, user]);

  async function handleCreateOrder(event) {
    event.preventDefault();
    if (!enquiryContext) return;
    setCreating(true);
    setNotice('');
    try {
      await api.post('/orders', {
        enquiryId: enquiryContext._id,
        productName: enquiryContext.productName,
        requestedQuantity: Number(formData.requestedQuantity),
        unit: formData.unit,
        agreedUnitPrice:
          formData.agreedUnitPrice === ''
            ? null
            : Number(formData.agreedUnitPrice),
        destinationCountry: formData.destinationCountry,
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          country: formData.destinationCountry,
          phone: formData.phone,
        },
        orderNotes: formData.orderNotes,
      });
      setNotice('Order request submitted.');
      setSearchParams({});
      setEnquiryContext(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(
        err.response?.data?.message || 'Unable to create order request.'
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdateStatus(orderId, payload) {
    setNotice('');
    try {
      const res = await api.patch(`/orders/${orderId}/status`, payload);
      setNotice(res.data.message || 'Order updated.');
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to update order.');
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-neon-navy">
            <ClipboardList className="h-6 w-6 text-neon-orange" />
            Order Management
          </h1>
          <p className="mt-1 text-xs text-neon-slate">
            {isSupplier
              ? 'Review buyer order requests and update fulfillment progress.'
              : 'Initiate order requests from enquiries and track supplier fulfillment.'}
          </p>
        </div>
      </div>

      {!allowed ? (
        <p className="rounded-xl border border-neon-border bg-white p-5 text-sm text-neon-slate">
          Sign in as a buyer or supplier to manage orders.
        </p>
      ) : (
        <>
          {enquiryContext && user.role === 'buyer' && (
            <form
              onSubmit={handleCreateOrder}
              className="space-y-4 rounded-2xl border border-orange-200 bg-orange-50/50 p-5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-neon-navy">
                <CheckCircle2 className="h-4 w-4 text-neon-orange" />
                Initiate Order Request for {enquiryContext.productName}
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neon-navy">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.requestedQuantity}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        requestedQuantity: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neon-navy">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, unit: e.target.value }))
                    }
                    className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neon-navy">
                    Agreed Unit Price (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Optional"
                    value={formData.agreedUnitPrice}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        agreedUnitPrice: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neon-navy">
                    Destination *
                  </label>
                  <select
                    value={formData.destinationCountry}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        destinationCountry: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm"
                  >
                    {DELIVERY_LOCATIONS.map((loc) => (
                      <option key={loc.code} value={loc.label}>
                        {loc.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Street address"
                  value={formData.street}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, street: e.target.value }))
                  }
                  className="rounded-lg border border-neon-border bg-white px-3 py-2 text-xs sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="City / State"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, city: e.target.value }))
                  }
                  className="rounded-lg border border-neon-border bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Postal code / Phone (+91...)"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="rounded-lg border border-neon-border bg-white px-3 py-2 text-xs"
                />
              </div>

              <textarea
                rows={2}
                maxLength={2000}
                placeholder="Order notes, Incoterms, delivery schedule..."
                value={formData.orderNotes}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, orderNotes: e.target.value }))
                }
                className="w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark disabled:opacity-60"
                >
                  {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Submit Order Request
                </button>
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="cursor-pointer rounded-lg border border-neon-border bg-white px-4 py-2 text-xs font-semibold text-neon-navy"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-neon-border bg-white px-3 py-2 text-xs font-semibold text-neon-navy"
            >
              <option value="">All order statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setVersion((v) => v + 1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-white px-3 py-2 text-xs font-semibold text-neon-navy hover:bg-neon-muted"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>

          {notice && (
            <p role="status" className="text-sm font-semibold text-neon-navy">
              {notice}
            </p>
          )}

          {loading ? (
            <div className="flex items-center gap-2 py-10 text-xs text-neon-slate">
              <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Package className="mx-auto h-9 w-9 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-neon-navy">
                No order requests found
              </p>
              <p className="mt-1 text-xs text-neon-slate">
                Accepted enquiries can be converted into order requests from the
                Enquiries page.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  isSupplier={isSupplier}
                  onUpdateStatus={handleUpdateStatus}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
