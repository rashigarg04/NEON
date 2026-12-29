import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import api from '../services/api';

const box = 'rounded-xl border border-neon-border bg-white p-4';
const field = 'mt-1 w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm';
const button = 'cursor-pointer rounded-lg border border-neon-border px-3 py-2 text-sm font-semibold';
const message = (err) => err.response?.data?.message || 'Something went wrong. Try again.';
const TABS = ['Overview', 'Profile', 'Products', 'Enquiries'];

const PROFILE_FIELDS = [
  ['profileDescription', 'Company description', 'area', true],
  ['businessType', 'Business type'],
  ['yearEstablished', 'Year established', 'number'],
  ['manufacturingCapabilities', 'Capabilities (one per line)', 'area'],
  ['productPortfolio', 'Product range (one per line)', 'area'],
  ['exportMarkets', 'Export markets (one per line)', 'area'],
];
const PRODUCT_FIELDS = [
  ['productName', 'Product name', 'text', true],
  ['description', 'Description', 'area', true],
  ['countryOfOrigin', 'Country of origin', 'text', true],
  ['hsCode', 'HS Code (optional, e.g. 8413.70)'],
  ['minimumOrderQuantity', 'Minimum order quantity', 'number', true],
  ['minimumOrderUnit', 'Unit (for example Units or Kg)'],
  ['indicativePrice', 'Price in USD (optional)', 'number'],
  ['specifications', 'Specifications, one per line, like Power: 5 kW', 'area'],
  ['images', 'Image links starting with https://, one per line', 'area'],
];

// A small form built from a list of fields.
function Form({ fields, initial, onSave, submitLabel, children }) {
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    await onSave(Object.fromEntries(new FormData(form)), form);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className={`${box} space-y-3 text-sm`}>
      {children}
      {fields.map(([name, label, type = 'text', required]) => (
        <label key={name} className="block">
          {label}
          {type === 'area' ? (
            <textarea name={name} rows={3} maxLength={3000} required={required} defaultValue={initial[name]} className={field} />
          ) : (
            <input name={name} type={type} min={type === 'number' ? 0 : undefined} step="any" required={required} defaultValue={initial[name]} className={field} />
          )}
        </label>
      ))}
      <button type="submit" disabled={busy} className={button}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('Overview');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [aiDraftMeta, setAiDraftMeta] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);

  const load = () => api.get('/dashboard').then((res) => setData(res.data)).catch((err) => setNotice(message(err)));
  useEffect(() => {
    load();
  }, []);

  if (!data) return <p role="status">{notice || 'Loading…'}</p>;
  if (!data.supplier) return <p>Start by <Link to="/verification" className="underline">submitting your company details</Link>.</p>;

  const { supplier, products, enquiries, categories, stats } = data;
  const verified = supplier.verificationStatus === 'verified';

  async function run(action, done) {
    setNotice('');
    try {
      await action();
      await load();
      setNotice(done);
      return true;
    } catch (err) {
      setNotice(message(err));
      return false;
    }
  }

  async function saveProduct(values, form) {
    const saved = await run(
      () => (editing ? api.patch(`/dashboard/products/${editing._id}`, values) : api.post('/dashboard/products', values)),
      'Product saved.'
    );
    if (saved) {
      form.reset();
      setEditing(null);
    }
  }

  const joined = (value) => (value || []).join('\n');
  const profile = {
    ...supplier,
    manufacturingCapabilities: joined(supplier.manufacturingCapabilities),
    productPortfolio: joined(supplier.productPortfolio),
    exportMarkets: joined(supplier.exportMarkets),
  };
  const product = editing
    ? { ...editing, images: joined(editing.images), specifications: joined(editing.technicalSpecifications.map((s) => `${s.label}: ${s.value}`)) }
    : {};

  return (
    <div className="space-y-4">
      <p className="text-sm">
        <strong>{supplier.companyName}</strong> · Verification: {supplier.verificationStatus.replace('_', ' ')} ·{' '}
        <Link to="/verification" className="underline">Verification and documents</Link>
      </p>
      <nav aria-label="Dashboard" className="flex flex-wrap gap-2">
        {TABS.map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => { setTab(name); setNotice(''); }} className={`${button} ${tab === name ? 'bg-neon-orange text-white' : 'bg-white'}`}>
            {name}
          </button>
        ))}
      </nav>
      <p role="status" className="text-sm font-semibold">{notice}</p>

      {tab === 'Overview' && (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(stats).map(([label, value]) => (
            <div key={label} className={box}>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-neon-slate">{label}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'Profile' && (
        <Form fields={PROFILE_FIELDS} initial={profile} submitLabel="Save profile" onSave={(values) => run(() => api.patch('/dashboard/profile', values), 'Profile saved.')} />
      )}

      {tab === 'Products' && (
        <>
          {verified ? (
            <Form key={editing?._id || 'new'} fields={PRODUCT_FIELDS} initial={product} submitLabel={editing ? 'Save changes' : 'Publish product'} onSave={saveProduct}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">{editing ? `Edit ${editing.productName}` : 'Add a product'}</h2>
                <button
                  type="button"
                  disabled={aiBusy}
                  onClick={async (e) => {
                    const formEl = e.currentTarget.closest('form');
                    const fd = new FormData(formEl);
                    const productName = String(fd.get('productName') || '').trim();
                    if (!productName) {
                      setNotice('Enter a product name first to generate an AI description draft.');
                      return;
                    }
                    setAiBusy(true);
                    setNotice('');
                    try {
                      const res = await api.post('/ai/generate-description', {
                        productName,
                        category: fd.get('category'),
                        countryOfOrigin: fd.get('countryOfOrigin'),
                        specifications: fd.get('specifications'),
                      });
                      const descInput = formEl.elements.namedItem('description');
                      if (descInput) descInput.value = res.data.description;
                      setAiDraftMeta(res.data);
                      setNotice('Draft generated in description field. Review and edit before publishing.');
                    } catch (err) {
                      setNotice(message(err));
                    } finally {
                      setAiBusy(false);
                    }
                  }}
                  className={button}
                >
                  {aiBusy ? 'Generating…' : 'Generate AI Description Draft'}
                </button>
              </div>
              {aiDraftMeta && (
                <div className="rounded-lg border border-orange-200 bg-orange-50/70 p-3 text-xs text-neon-navy">
                  <p className="font-semibold">
                    {aiDraftMeta.aiUsed ? 'AI Generated Draft' : 'Structured Template Draft (No AI key configured)'}
                  </p>
                  {aiDraftMeta.keywords?.length > 0 && (
                    <p className="mt-1">Suggested keywords: {aiDraftMeta.keywords.join(', ')}</p>
                  )}
                </div>
              )}
              <label className="block">
                Category
                <select name="category" required defaultValue={editing?.category || ''} className={field}>
                  <option value="">Choose…</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block">
                Availability
                <select name="availabilityStatus" defaultValue={editing?.availabilityStatus || 'on_request'} className={field}>
                  <option value="in_stock">In stock</option>
                  <option value="made_to_order">Made to order</option>
                  <option value="limited_stock">Limited stock</option>
                  <option value="on_request">On request</option>
                </select>
              </label>
              {editing && <button type="button" className={button} onClick={() => setEditing(null)}>Cancel editing</button>}
            </Form>
          ) : (
            <p className="text-sm">You can add and edit products once your company is verified.</p>
          )}
          {products.map((p) => (
            <div key={p._id} className={`${box} flex flex-wrap items-center gap-2 text-sm`}>
              <Link to={`/products/${p.slug}`} className="mr-auto font-semibold underline">{p.productName}</Link>
              {verified && <button type="button" className={button} onClick={() => { setEditing(p); window.scrollTo(0, 0); }}>Edit</button>}
              <button
                type="button"
                className={button}
                onClick={(e) => {
                  // A second click confirms the deletion.
                  if (e.currentTarget.textContent === 'Delete') e.currentTarget.textContent = 'Click again to delete';
                  else run(() => api.delete(`/dashboard/products/${p._id}`), 'Product deleted.');
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </>
      )}

      {tab === 'Enquiries' && (
        <>
          {enquiries.length === 0 && <p className="text-sm">No enquiries yet.</p>}
          {enquiries.map((e) => (
            <div key={e._id} className={`${box} break-words text-sm`}>
              <p className="font-semibold">{e.productName || 'General enquiry'} · {e.status.replace('_', ' ')}</p>
              <p>{e.buyerName} ({e.buyerEmail}) · {new Date(e.createdAt).toLocaleDateString()}</p>
              <p>{e.quantity ? `${e.quantity} ${e.unit}` : 'Quantity not given'}{e.destinationMarket && ` to ${e.destinationMarket}`}</p>
              <p>{e.additionalRequirements}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useOutletContext();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold">Supplier dashboard</h1>
      {user?.role === 'supplier' ? <Dashboard key={user.id} /> : <p>Sign in as a supplier to use this page.</p>}
    </div>
  );
}