import { useEffect, useState } from 'react';
import api from '../services/api';

export default function ApprovedCertificates({ supplierId, productId }) {
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api.get(`/documents/public/${supplierId}`)
      .then(({ data }) => !cancelled && setDocuments(data.documents))
      .catch(() => !cancelled && setDocuments([]));
    return () => {
      cancelled = true;
    };
  }, [supplierId]);

  // Company-wide certificates, plus the ones for this product.
  const shown = documents.filter((d) => !d.productId || !productId || d.productId === productId);
  if (shown.length === 0) return null;

  return (
    <section className="rounded-xl border border-neon-border bg-white p-5">
      <h2 className="font-bold">Certificates reviewed by NEON</h2>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {shown.map((d) => (
          <li key={d._id}>{d.title}{d.productName && ` (${d.productName})`}</li>
        ))}
      </ul>
    </section>
  );
}