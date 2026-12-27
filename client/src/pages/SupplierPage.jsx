import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import SourcingEnquiryForm from '../components/SourcingEnquiryForm';
import { fetchSupplierProductsApi } from '../services/marketplaceService';
import ApprovedCertificates from '../components/ApprovedCertificates';

const box = 'rounded-xl border border-neon-border bg-white p-5';

function Tags({ title, items }) {
  return (
    <section className={box}>
      <h2 className="font-bold">{title}</h2>
      {items.length ? (
        <ul className="mt-2 list-disc pl-5 text-sm">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      ) : (
        <p className="mt-2 text-sm text-neon-slate">Not provided.</p>
      )}
    </section>
  );
}

export default function SupplierPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { openQuote } = useOutletContext();
  const [state, setState] = useState({ loading: true });
  const [enquiring, setEnquiring] = useState(false);

  useEffect(() => {
    let cancelled = false;
    window.scrollTo(0, 0);
    setState({ loading: true });
    fetchSupplierProductsApi(slug)
      .then((res) => !cancelled && setState(res))
      .catch((err) => !cancelled && setState({ error: err.response?.data?.message || 'Could not load this supplier.' }));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const { loading, error, supplier, products } = state;

  if (loading) return <p role="status" className="p-10 text-center">Loading supplier…</p>;
  if (error) return <p role="alert" className="p-10 text-center text-red-700">{error}</p>;

  const facts = [
    ['Location', [supplier.city, supplier.countryOfOperation].filter(Boolean).join(', ')],
    // "Verified" is shown only when there is evidence on record, as your supplier cards do.
    ['Verification', supplier.verificationStatus === 'verified' && !supplier.verificationEvidence ? 'unverified' : supplier.verificationStatus],
    ['Business type', supplier.businessType],
    ['Established', supplier.yearEstablished],
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <Link to="/products" className="text-sm underline">All products</Link>

      <header className={box}>
        <div className="flex flex-wrap items-center gap-4">
          {supplier.logoUrl && <img src={supplier.logoUrl} alt="" className="h-16 w-16 rounded-lg object-contain" />}
          <h1 className="text-2xl font-bold">{supplier.companyName}</h1>
        </div>
        {supplier.isDemoData && <p className="mt-1 text-sm text-amber-700">Demonstration profile</p>}
        <p className="mt-3 text-sm leading-relaxed">{supplier.profileDescription}</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-neon-slate">{label}</dt>
              <dd className="font-semibold">{value || 'Not provided'}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => setEnquiring(true)} className="mt-4 cursor-pointer rounded-lg bg-neon-orange px-4 py-2.5 text-sm font-semibold text-white hover:bg-neon-orange-dark">
          Send enquiry
        </button>
      </header>

      {supplier.imageUrls.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {supplier.imageUrls.map((src) => (
            <img key={src} src={src} alt={`${supplier.companyName} facility or product`} className="aspect-video w-full rounded-xl object-cover" />
          ))}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        <Tags title="Manufacturing capabilities" items={supplier.manufacturingCapabilities} />
        <Tags title="Product range" items={supplier.productPortfolio} />
        <Tags title="Export markets" items={supplier.exportMarkets} />
      </div>
      <ApprovedCertificates supplierId={supplier.id} />

      <section>
        <h2 className="text-lg font-bold">Listed products ({products.length})</h2>
        {products.length === 0 && <p className="mt-2 text-sm">This supplier has no listed products.</p>}
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={(item) => navigate(`/products/${item.slug}`)}
              onRequestQuote={openQuote}
            />
          ))}
        </div>
      </section>

      {enquiring && (
        <SourcingEnquiryForm
          isOpen
          onClose={() => setEnquiring(false)}
          initialSupplierName={supplier.companyName}
          initialSupplierId={supplier.id}
        />
      )}
    </div>
  );
}