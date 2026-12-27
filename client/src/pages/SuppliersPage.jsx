import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SupplierCard from '../components/SupplierCard';
import SourcingEnquiryForm from '../components/SourcingEnquiryForm';
import api from '../services/api';

const field = 'w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm';
const button = 'cursor-pointer rounded-lg border border-neon-border bg-white px-3 py-2 text-sm font-semibold disabled:cursor-default disabled:opacity-40';

export default function SuppliersPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [enquiry, setEnquiry] = useState(null);
  const query = params.toString();
  const [term, setTerm] = useState(params.get('q') || '');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setTerm(new URLSearchParams(query).get('q') || '');
    api.get(`/suppliers/discover?${query}`)
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.message || 'Could not load suppliers.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query]);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  }

  const select = (key, label, options) => (
    <select aria-label={label} className={field} value={params.get(key) || ''} onChange={(e) => update(key, e.target.value)}>
      <option value="">{label}: any</option>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  );
  const page = data?.pagination.page || 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-bold">Suppliers</h1>

      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); update('q', term.trim()); }}>
        <input type="search" aria-label="Search suppliers" placeholder="Search by company, product or capability" maxLength={100} className={field} value={term} onChange={(e) => setTerm(e.target.value)} />
        <button type="submit" className={button}>Search</button>
      </form>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {select('country', 'Country', data?.options.countries || [])}
        {select('category', 'Category', data?.options.categories || [])}
        {select('verificationStatus', 'Verification', ['verified', 'pending', 'unverified'])}
        <select aria-label="Sort by" className={field} value={params.get('sort') || 'name_asc'} onChange={(e) => update('sort', e.target.value)}>
          <option value="name_asc">Name: A to Z</option>
          <option value="name_desc">Name: Z to A</option>
          <option value="products">Most products</option>
        </select>
        <button type="button" className={button} onClick={() => { setTerm(''); setParams({}); }}>Clear all</button>
      </div>

      <p role="status" className="mt-4 text-sm text-neon-slate">
        {loading ? 'Loading suppliers…' : !error && `${data.pagination.total} suppliers found`}
      </p>
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[1, 2, 3].map((n) => <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200 motion-reduce:animate-none" />)}
        </div>
      ) : (
        !error && (
          <>
            {data.results.length === 0 && <p className="mt-3 text-sm">No suppliers match. Try Clear all.</p>}
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.results.map((supplier) => (
                <SupplierCard key={supplier.id} supplier={supplier} onViewProfile={() => navigate(`/suppliers/${supplier.slug}`)} onEnquire={() => setEnquiry(supplier)} />
              ))}
            </div>
            {data.pagination.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                <button type="button" className={button} disabled={page <= 1} onClick={() => update('page', String(page - 1))}>Previous</button>
                Page {page} of {data.pagination.totalPages}
                <button type="button" className={button} disabled={!data.pagination.hasMore} onClick={() => update('page', String(page + 1))}>Next</button>
              </div>
            )}
          </>
        )
      )}

      {enquiry && (
        <SourcingEnquiryForm isOpen onClose={() => setEnquiry(null)} initialSupplierName={enquiry.companyName} initialSupplierId={enquiry.id} />
      )}
    </div>
  );
}