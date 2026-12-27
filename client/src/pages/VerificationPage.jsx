import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import DocumentsPanel from '../components/DocumentsPanel';
import api from '../services/api';

const box = 'rounded-xl border border-neon-border bg-white p-5';
const field = 'mt-1 w-full rounded-lg border border-neon-border px-3 py-2 text-sm';
const button = 'cursor-pointer rounded-lg border border-neon-border px-3 py-2 text-sm font-semibold';
const LABELS = { pending: 'Pending', under_review: 'Under review', verified: 'Verified', rejected: 'Rejected', unverified: 'Not submitted' };
const FIELDS = [
  ['companyName', 'Company name', 150],
  ['registrationNumber', 'Business registration number', 80],
  ['contactPerson', 'Contact person', 100],
  ['countryOfOperation', 'Country', 80],
  ['city', 'City (optional)', 80],
];
const message = (err) => err.response?.data?.message || 'Something went wrong. Try again.';

function SupplierForm() {
  const [form, setForm] = useState(null);
  const [current, setCurrent] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get('/verification/mine')
      .then(({ data }) => {
        setCurrent(data.supplier);
        setForm({ ...data.supplier, ...data.supplier?.verification });
      })
      .catch((err) => setNotice(message(err)));
  }, []);

  if (!form) return <p role="status">{notice || 'Loading…'}</p>;

  async function submit(event) {
    event.preventDefault();
    setNotice('Sending…');
    try {
      const { data } = await api.post('/verification/mine', form);
      setCurrent(data.supplier);
      setNotice('Submitted for review.');
    } catch (err) {
      setNotice(message(err));
    }
  }

  return (
    <form onSubmit={submit} className={`${box} space-y-3 text-sm`}>
      <p>Status: <strong>{LABELS[current?.verificationStatus || 'unverified']}</strong></p>
      {current?.verificationStatus === 'rejected' && <p className="text-red-700">Reason: {current.verification.reviewNote}</p>}
      {current?.verificationStatus === 'verified' && <p>Submitting changes removes your verified badge until they are reviewed.</p>}
      {FIELDS.map(([key, label, max]) => (
        <label key={key} className="block">
          {label}
          <input className={field} maxLength={max} required={key !== 'city'} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </label>
      ))}
      <label className="block">
        About your company
        <textarea className={field} rows={4} maxLength={2000} required value={form.profileDescription || ''} onChange={(e) => setForm({ ...form, profileDescription: e.target.value })} />
      </label>
      <button type="submit" className={button}>Submit for verification</button>
      <p role="status">{notice}</p>
    </form>
  );
}

function AdminReview() {
  const [suppliers, setSuppliers] = useState(null);
  const [notes, setNotes] = useState({});
  const [notice, setNotice] = useState('');

  const load = () => api.get('/verification/admin').then(({ data }) => setSuppliers(data.suppliers)).catch((err) => setNotice(message(err)));
  useEffect(() => {
    load();
  }, []);

  async function review(supplier, status) {
    setNotice('');
    try {
      await api.patch(`/verification/admin/${supplier._id}`, { status, note: notes[supplier._id], submittedAt: supplier.verification.submittedAt });
      setNotice(`${supplier.companyName}: ${LABELS[status]}`);
    } catch (err) {
      setNotice(message(err));
    }
    load();
  }

  return (
    <div className="space-y-4">
      <p role="status" className="text-sm font-semibold">{notice}</p>
      {suppliers?.length === 0 && <p>No submissions yet.</p>}
      {suppliers?.map((s) => (
        <section key={s._id} className={`${box} space-y-2 text-sm`}>
          <h2 className="font-bold">{s.companyName}: {LABELS[s.verificationStatus]}</h2>
          <p>Registration: {s.verification.registrationNumber}<br />Contact: {s.verification.contactPerson}<br />Location: {[s.city, s.countryOfOperation].filter(Boolean).join(', ')}</p>
          <p>{s.profileDescription}</p>
          <label className="block">
            What you checked, or why you reject (approval notes are public)
            <input className={field} maxLength={500} value={notes[s._id] || ''} onChange={(e) => setNotes({ ...notes, [s._id]: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-2">
            {['under_review', 'verified', 'rejected'].map((status) => (
              <button key={status} type="button" className={button} onClick={() => review(s, status)}>
                {status === 'verified' ? 'Approve' : status === 'rejected' ? 'Reject' : 'Mark under review'}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function VerificationPage() {
  const { user } = useOutletContext();

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold">Supplier verification</h1>
      {user?.role === 'admin' ? <AdminReview /> : user?.role === 'supplier' ? <SupplierForm /> : <p>Sign in as a supplier or admin to use this page.</p>}
      {(user?.role === 'admin' || user?.role === 'supplier') && <DocumentsPanel key={user.id} admin={user.role === 'admin'} />}
    </div>
  );
}