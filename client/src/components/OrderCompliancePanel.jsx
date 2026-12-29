import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, ShieldAlert } from 'lucide-react';
import api from '../services/api';

const DOC_LABELS = {
  commercial_invoice: 'Commercial Invoice',
  proforma_invoice: 'Proforma Invoice',
  packing_list: 'Packing List',
  purchase_order: 'Purchase Order',
  certificate_of_origin: 'Certificate of Origin',
  shipping_document: 'Shipping Document',
};

export default function OrderCompliancePanel({ orderId }) {
  const [compliance, setCompliance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/compliance/order/${orderId}`)
      .then((res) => {
        if (!cancelled) setCompliance(res.data.compliance || null);
      })
      .catch(() => {
        if (!cancelled) setCompliance(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <div className="mt-3 space-y-2.5 rounded-xl border border-neon-border bg-neon-surface p-3.5 text-xs">
      <div className="flex items-center gap-1.5 font-bold text-neon-navy">
        <ShieldAlert className="h-4 w-4 text-neon-orange" />
        Customs &amp; Trade Compliance Summary
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-2 text-neon-slate">
          <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
          Checking compliance metadata...
        </div>
      ) : !compliance ? (
        <p className="text-neon-slate">Unable to load compliance details.</p>
      ) : (
        <>
          <div className="grid gap-2 rounded-lg border border-neon-border bg-white p-3 sm:grid-cols-3">
            <p>
              HS Code:{' '}
              <strong className="text-neon-navy">{compliance.hsCode}</strong>
            </p>
            <p>
              Origin:{' '}
              <strong className="text-neon-navy">
                {compliance.originCountry}
              </strong>
            </p>
            <p>
              Destination:{' '}
              <strong className="text-neon-navy">
                {compliance.destinationCountry}
              </strong>
            </p>
          </div>

          {compliance.missingDocuments?.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Missing Recommended Documents:</p>
                <p className="mt-0.5">
                  {compliance.missingDocuments
                    .map((d) => DOC_LABELS[d] || d)
                    .join(', ')}
                </p>
              </div>
            </div>
          )}

          {compliance.unverifiedDocuments?.length > 0 && (
            <p className="text-[11px] text-neon-slate">
              Pending review:{' '}
              {compliance.unverifiedDocuments
                .map((d) => DOC_LABELS[d] || d)
                .join(', ')}
            </p>
          )}

          {compliance.referenceNotes && (
            <p className="rounded-lg bg-white p-2.5 text-neon-navy">
              <strong>Reference Note:</strong> {compliance.referenceNotes}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-neon-slate">
            {compliance.disclaimer}
          </p>
        </>
      )}
    </div>
  );
}
