import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import SourcingEnquiryForm from '../components/SourcingEnquiryForm';
import { fetchProductByIdApi } from '../services/productShowcaseService';
import { fetchSupplierByIdApi } from '../services/marketplaceService';
import ApprovedCertificates from '../components/ApprovedCertificates';

const box = 'rounded-xl border border-neon-border bg-white p-5';

function Facts({ rows }) {
  return (
    <dl className="mt-3 text-sm">
      {rows.map(([label, value], index) => (
        <div key={`${label}-${index}`} className="grid grid-cols-2 gap-3 border-b border-neon-border py-2">
          <dt className="text-neon-slate">{label}</dt>
          <dd className="font-semibold">{value || 'Not provided'}</dd>
        </div>
      ))}
    </dl>
  );
}

function List({ title, items }) {
  return (
    <section className={box}>
      <h2 className="font-bold">{title}</h2>
      {items?.length ? (
        <ul className="mt-2 list-disc pl-5 text-sm">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      ) : (
        <p className="mt-2 text-sm text-neon-slate">None listed.</p>
      )}
    </section>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user, openAuth } = useOutletContext() || {};
  const [state, setState] = useState({ loading: true });
  const [imageIndex, setImageIndex] = useState(0);
  const [enquiring, setEnquiring] = useState(false);

  useEffect(() => {
    let cancelled = false;
    window.scrollTo(0, 0);
    setState({ loading: true });
    setImageIndex(0);

    async function load() {
      const { product } = await fetchProductByIdApi(id);
      // A missing supplier must not hide the product.
      const supplier = product.supplierSlug
        ? await fetchSupplierByIdApi(product.supplierSlug).then((res) => res.supplier).catch(() => null)
        : null;
      if (!cancelled) setState({ product, supplier });
    }

    load().catch((err) => {
      if (!cancelled) setState({ error: err.response?.data?.message || 'Could not load this product.' });
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const { loading, error, product, supplier } = state;

  if (loading) return <p role="status" className="p-10 text-center">Loading product…</p>;
  if (error) {
    return (
      <div className="p-10 text-center">
        <p role="alert" className="text-red-700">{error}</p>
        <Link to="/products" className="mt-3 inline-block underline">View all products</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <Link to="/products" className="text-sm underline">All products</Link>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-neon-muted">
            {product.images[imageIndex] ? (
              <img src={product.images[imageIndex]} alt={product.productName} className="h-full w-full object-contain" />
            ) : (
              <span className="text-sm text-neon-slate">No photo yet</span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-2 flex gap-2 overflow-x-auto">
              {product.images.map((src, index) => (
                <button key={src} type="button" onClick={() => setImageIndex(index)} aria-label={`Show photo ${index + 1}`} aria-pressed={index === imageIndex}>
                  <img src={src} alt="" className="h-16 w-16 rounded-lg object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold">{product.productName}</h1>
          {product.isDemoData && <p className="mt-1 text-sm text-amber-700">Demonstration listing</p>}
          <p className="mt-3 text-sm leading-relaxed">{product.description}</p>
          <Facts
            rows={[
              ['Price', product.formattedPrice || 'Quote on request'],
              ['Minimum order', product.moq],
              ['Origin country', product.countryOfOrigin],
              ['Availability', product.availabilityStatus.replaceAll('_', ' ')],
              ['Category', product.category],
              ['Packaging', product.packagingInformation],
            ]}
          />
          <button type="button" onClick={() => setEnquiring(true)} className="mt-4 w-full cursor-pointer rounded-lg bg-neon-orange px-4 py-3 font-semibold text-white hover:bg-neon-orange-dark">
            Send enquiry to supplier
          </button>
        </div>
      </div>

      <section className={box}>
        <h2 className="font-bold">Specifications</h2>
        <Facts rows={product.technicalSpecifications.map((s) => [s.label, s.value])} />
      </section>

      <section className={box}>
        <h2 className="font-bold">Supplier</h2>
        <Facts
          rows={[
            ['Company', supplier?.companyName || product.supplierName],
            ['Location', [supplier?.city, supplier?.countryOfOperation].filter(Boolean).join(', ')],
            ['Verification', supplier?.verificationStatus || 'unverified'],
          ]}
        />
        {supplier && (
  <>
    <p className="mt-3 text-sm">{supplier.profileDescription}</p>
    <Link to={`/suppliers/${supplier.slug}`} className="mt-3 inline-block text-sm font-semibold underline">
      View supplier profile
    </Link>
  </>
)}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <List title="Certifications" items={product.certifications} />
        <List title="Export documents" items={product.exportDocumentation} />
      </div>
      {supplier && <ApprovedCertificates supplierId={supplier.id} productId={product.id} />}

      {enquiring && (
        <SourcingEnquiryForm
          isOpen
          onClose={() => setEnquiring(false)}
          initialProductName={product.productName}
          initialProductSlug={product.slug}
          initialProductId={product.id}
          initialSupplierName={product.supplierName}
          initialSupplierId={product.supplierId || ''}
          user={user}
          onOpenAuth={openAuth}
        />
      )}
    </div>
  );
}