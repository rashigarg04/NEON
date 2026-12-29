import { useEffect, useState } from 'react';
import { Loader2, MapPin, Ship, Truck } from 'lucide-react';
import api from '../services/api';

const SHIPMENT_STATUSES = [
  'Pending',
  'Ready for Dispatch',
  'Dispatched',
  'In Transit',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
  'Delayed',
  'Cancelled',
];

const SHIPPING_METHODS = [
  { value: 'sea_freight', label: 'Sea Freight' },
  { value: 'air_freight', label: 'Air Freight' },
  { value: 'road_freight', label: 'Road Freight' },
  { value: 'express_courier', label: 'Express Courier' },
  { value: 'multimodal', label: 'Multimodal' },
];

const METHOD_LABELS = Object.fromEntries(
  SHIPPING_METHODS.map((m) => [m.value, m.label])
);

const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : 'Not set');

export default function OrderShipmentPanel({
  orderId,
  destinationCountry,
  isSupplier,
}) {
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  // Create shipment form state (supplier)
  const [createForm, setCreateForm] = useState({
    shippingMethod: 'sea_freight',
    carrierName: '',
    trackingReference: '',
    originLocation: '',
    destinationLocation: destinationCountry || '',
    estimatedDeliveryDate: '',
  });

  // Update shipment status form state (supplier)
  const [nextStatus, setNextStatus] = useState('In Transit');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/shipments/order/${orderId}`)
      .then((res) => {
        if (!cancelled) {
          setShipment(res.data.shipment || null);
          if (res.data.shipment?.status) {
            setNextStatus(res.data.shipment.status);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setShipment(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function handleCreate(event) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      const res = await api.post(`/shipments/order/${orderId}`, createForm);
      setShipment(res.data.shipment);
      setNotice('Shipment record created.');
    } catch (err) {
      setNotice(
        err.response?.data?.message || 'Unable to create shipment record.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusUpdate(event) {
    event.preventDefault();
    if (!shipment) return;
    setBusy(true);
    setNotice('');
    try {
      const res = await api.patch(`/shipments/${shipment._id}/status`, {
        status: nextStatus,
        location,
        note,
      });
      setShipment(res.data.shipment);
      setLocation('');
      setNote('');
      setNotice(res.data.message || 'Shipment updated.');
    } catch (err) {
      setNotice(
        err.response?.data?.message || 'Unable to update shipment status.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-neon-border bg-neon-surface p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-neon-navy">
          <Ship className="h-4 w-4 text-neon-orange" />
          Shipping &amp; Logistics
        </span>
        {shipment && (
          <span className="rounded-full bg-neon-navy px-2.5 py-0.5 text-[10px] font-semibold text-white">
            {shipment.shipmentReference} · {shipment.status}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-2 text-neon-slate">
          <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
          Loading shipment details...
        </div>
      ) : !shipment ? (
        isSupplier ? (
          <form onSubmit={handleCreate} className="space-y-2">
            <p className="text-[11px] text-neon-slate">
              Create a shipment record once dispatch details are arranged.
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              <select
                aria-label="Shipping method"
                value={createForm.shippingMethod}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    shippingMethod: e.target.value,
                  }))
                }
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              >
                {SHIPPING_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Carrier name *"
                value={createForm.carrierName}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, carrierName: e.target.value }))
                }
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
              <input
                type="text"
                placeholder="Carrier Ref / AWB / BL (optional)"
                value={createForm.trackingReference}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    trackingReference: e.target.value,
                  }))
                }
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Origin port / city *"
                value={createForm.originLocation}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    originLocation: e.target.value,
                  }))
                }
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
              <input
                type="text"
                required
                placeholder="Destination *"
                value={createForm.destinationLocation}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    destinationLocation: e.target.value,
                  }))
                }
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
              <input
                type="date"
                aria-label="Estimated delivery date"
                value={createForm.estimatedDeliveryDate}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    estimatedDeliveryDate: e.target.value,
                  }))
                }
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neon-orange-dark disabled:opacity-50"
            >
              <Truck className="h-3.5 w-3.5" />
              {busy ? 'Creating...' : 'Create Shipment'}
            </button>
          </form>
        ) : (
          <p className="rounded-lg bg-white px-3 py-2.5 text-neon-slate">
            No shipment record has been created by the supplier yet.
          </p>
        )
      ) : (
        <div className="space-y-3">
          <div className="grid gap-2 rounded-lg border border-neon-border bg-white p-3 sm:grid-cols-2">
            <p>
              Method:{' '}
              <strong className="text-neon-navy">
                {METHOD_LABELS[shipment.shippingMethod] ||
                  shipment.shippingMethod}
              </strong>
            </p>
            <p>
              Carrier:{' '}
              <strong className="text-neon-navy">{shipment.carrierName}</strong>
              {shipment.trackingReference
                ? ` (Ref: ${shipment.trackingReference})`
                : ''}
            </p>
            <p className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-neon-orange" />
              <span>
                {shipment.originLocation} &rarr; {shipment.destinationLocation}
              </span>
            </p>
            <p>
              Est. Delivery:{' '}
              <strong className="text-neon-navy">
                {formatDate(shipment.estimatedDeliveryDate)}
              </strong>
              {shipment.actualDeliveryDate
                ? ` · Delivered: ${formatDate(shipment.actualDeliveryDate)}`
                : ''}
            </p>
          </div>

          {shipment.history?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                Shipment History
              </p>
              <ul className="mt-1 space-y-1 text-[11px] text-neon-slate">
                {shipment.history.map((h, idx) => (
                  <li key={`${h.status}-${idx}`}>
                    <strong className="text-neon-navy">{h.status}</strong>
                    {h.location ? ` (${h.location})` : ''} — {h.note} &bull;{' '}
                    {new Date(h.at).toLocaleString()}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isSupplier && (
            <form
              onSubmit={handleStatusUpdate}
              className="grid gap-2 border-t border-neon-border pt-2.5 sm:grid-cols-4"
            >
              <select
                aria-label="Update shipment status"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              >
                {SHIPMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Current port / city"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
              <input
                type="text"
                placeholder="Update note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
              />
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer rounded-lg bg-neon-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-neon-navy-light disabled:opacity-50"
              >
                {busy ? 'Updating...' : 'Update Shipment'}
              </button>
            </form>
          )}
        </div>
      )}

      {notice && (
        <p role="status" className="text-[11px] font-semibold text-neon-navy">
          {notice}
        </p>
      )}
    </div>
  );
}
