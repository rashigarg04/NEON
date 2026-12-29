import { useEffect, useState } from 'react';
import { Download, FileCheck2, Loader2, Upload } from 'lucide-react';
import api from '../services/api';

const DOC_TYPES = [
  { value: 'commercial_invoice', label: 'Commercial Invoice' },
  { value: 'proforma_invoice', label: 'Proforma Invoice' },
  { value: 'packing_list', label: 'Packing List' },
  { value: 'purchase_order', label: 'Purchase Order' },
  { value: 'certificate_of_origin', label: 'Certificate of Origin' },
  { value: 'shipping_document', label: 'Shipping Document' },
];

const DOC_TYPE_LABELS = Object.fromEntries(
  DOC_TYPES.map((d) => [d.value, d.label])
);

const STATUS_BADGE = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  verified: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rejected: 'border-red-200 bg-red-50 text-red-700',
};

const STATUS_LABEL = {
  pending: 'Pending Review',
  verified: 'Verified',
  rejected: 'Rejected',
};

export default function OrderTradeDocuments({ orderId }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const [docType, setDocType] = useState('commercial_invoice');
  const [title, setTitle] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/trade-documents/order/${orderId}`)
      .then((res) => {
        if (!cancelled) setDocuments(res.data.documents || []);
      })
      .catch(() => {
        if (!cancelled) setDocuments([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function handleUpload(event) {
    event.preventDefault();
    if (!file || !title.trim()) {
      setNotice('Add a title and select a PDF, JPG, or PNG file.');
      return;
    }

    const fd = new FormData();
    fd.append('documentType', docType);
    fd.append('title', title.trim());
    fd.append('referenceNumber', referenceNumber.trim());
    fd.append('file', file);

    setUploading(true);
    setNotice('');
    try {
      const res = await api.post(`/trade-documents/order/${orderId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.document) {
        setDocuments((prev) => [res.data.document, ...prev]);
      }
      setTitle('');
      setReferenceNumber('');
      setFile(null);
      event.target.reset();
      setNotice('Document uploaded (pending review).');
    } catch (err) {
      setNotice(
        err.response?.data?.message || 'Unable to upload trade document.'
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-neon-border bg-neon-surface p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-neon-navy">
          <FileCheck2 className="h-4 w-4 text-neon-orange" />
          International Trade Documents ({documents.length})
        </span>
        <span className="text-[11px] text-neon-slate">
          PDF, JPG, PNG up to 5 MB · Requires verification before legal reliance
        </span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-2 text-neon-slate">
          <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
          Loading documents...
        </div>
      ) : documents.length === 0 ? (
        <p className="rounded-lg bg-white px-3 py-2.5 text-neon-slate">
          No trade documents uploaded for this order yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {documents.map((doc) => (
            <li
              key={doc._id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neon-border bg-white px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-neon-navy">{doc.title}</span>
                  <span className="rounded bg-neon-muted px-1.5 py-0.5 text-[10px] font-semibold text-neon-slate">
                    {DOC_TYPE_LABELS[doc.documentType] || doc.documentType}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      STATUS_BADGE[doc.status] || STATUS_BADGE.pending
                    }`}
                  >
                    {STATUS_LABEL[doc.status] || doc.status}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-neon-slate">
                  {doc.fileName}
                  {doc.referenceNumber ? ` · Ref: ${doc.referenceNumber}` : ''} ·
                  Uploaded by {doc.uploaderRole}
                </p>
                {doc.reviewNote && (
                  <p className="mt-0.5 text-[11px] text-neon-navy">
                    Review note: {doc.reviewNote}
                  </p>
                )}
              </div>

              <a
                href={`/api/trade-documents/${doc._id}/file`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-neon-border bg-neon-surface px-2.5 py-1.5 text-[11px] font-semibold text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleUpload} className="space-y-2 border-t border-neon-border pt-2.5">
        <div className="grid gap-2 sm:grid-cols-3">
          <select
            aria-label="Trade document type"
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
          >
            {DOC_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            maxLength={120}
            placeholder="Document title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
          />
          <input
            type="text"
            maxLength={80}
            placeholder="Ref # (optional)"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs text-neon-navy outline-none focus:border-neon-orange"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-[11px] text-neon-slate file:mr-2 file:cursor-pointer file:rounded-md file:border file:border-neon-border file:bg-white file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-neon-navy"
          />
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-neon-navy-light disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>

        {notice && (
          <p role="status" className="text-[11px] font-semibold text-neon-navy">
            {notice}
          </p>
        )}
      </form>
    </div>
  );
}
