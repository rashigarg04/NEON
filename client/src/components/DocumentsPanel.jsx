import { useEffect, useState } from 'react';
import api from '../services/api';

const field = 'mt-1 w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm';
const button = 'cursor-pointer rounded-lg border border-neon-border px-3 py-2 text-sm font-semibold';
const message = (err) => err.response?.data?.message || 'Something went wrong. Try again.';

export default function DocumentsPanel({ admin = false }) {
  const [documents, setDocuments] = useState([]);
  const [products, setProducts] = useState([]);
  const [notes, setNotes] = useState({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const { data } = await api.get(admin ? '/documents/admin' : '/documents/mine');
      setDocuments(data.documents);
      setProducts(data.products || []);
    } catch (err) {
      setNotice(message(err));
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function run(action, done) {
    setBusy(true);
    setNotice('');
    try {
      await action();
      setNotice(done);
      await load();
    } catch (err) {
      setNotice(message(err));
    } finally {
      setBusy(false);
    }
  }

  function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    run(async () => {
      await api.post('/documents/mine', new FormData(form), { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 });
      form.reset();
    }, 'Uploaded. Waiting for review.');
  }

  return (
    <section className="mt-6 space-y-3 text-sm">
      <h2 className="text-lg font-bold">Certifications and documents</h2>

      {!admin && (
        <form onSubmit={upload} className="space-y-3 rounded-xl border border-neon-border bg-white p-5">
          <label className="block">Title<input name="title" required maxLength={120} className={field} /></label>
          <label className="block">
            Type
            <select name="kind" className={field}>
              <option value="certification">Certification (title becomes public if approved)</option>
              <option value="business">Business document (private)</option>
            </select>
          </label>
          <label className="block">
            Product (optional)
            <select name="productId" className={field}>
              <option value="">Whole company</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="block">File (PDF, JPG or PNG, up to 5 MB)<input type="file" name="file" required accept=".pdf,.jpg,.jpeg,.png" className={field} /></label>
          <button type="submit" disabled={busy} className={button}>{busy ? 'Please wait…' : 'Upload'}</button>
        </form>
      )}

      <p role="status" className="font-semibold">{notice}</p>
      {documents.length === 0 && <p>No documents yet.</p>}

      {documents.map((d) => (
        <div key={d._id} className="space-y-2 rounded-xl border border-neon-border bg-white p-4">
          <p className="break-words">
            <strong>{d.title}</strong> ({d.kind}) · {d.status}
            {admin && ` · ${d.supplier?.companyName || 'Unknown supplier'}`}
            {d.productName && ` · ${d.productName}`}
          </p>
          {d.status === 'rejected' && <p className="text-red-700">Reason: {d.reviewNote}</p>}
          {admin && (
            <label className="block">
              Reason (required to reject)
              <input className={field} maxLength={500} value={notes[d._id] || ''} onChange={(e) => setNotes({ ...notes, [d._id]: e.target.value })} />
            </label>
          )}
          <div className="flex flex-wrap gap-2">
            <a className={button} href={`${api.defaults.baseURL}/documents/${d._id}/file`}>Download</a>
            {admin ? (
              ['approved', 'rejected'].map((status) => (
                <button key={status} type="button" disabled={busy} className={button} onClick={() => run(() => api.patch(`/documents/admin/${d._id}`, { status, note: notes[d._id] }), `Marked ${status}.`)}>
                  {status === 'approved' ? 'Approve' : 'Reject'}
                </button>
              ))
            ) : (
              <button type="button" disabled={busy} className={button} onClick={() => run(() => api.delete(`/documents/mine/${d._id}`), 'Deleted.')}>Delete</button>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}