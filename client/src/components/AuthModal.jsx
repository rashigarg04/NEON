import { useEffect, useState } from 'react';
import api from '../services/api';

const field = 'mt-1 w-full rounded-lg border border-neon-border px-3 py-2 text-sm';
const primary = 'w-full cursor-pointer rounded-lg bg-neon-orange px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60';

export default function AuthModal({ mode, user, onSignedIn, onClose }) {
  const [view, setView] = useState('signin');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'buyer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!mode) return;
    setView(mode);
    setError('');
    setForm((f) => ({ ...f, password: '' }));
  }, [mode]);

  if (!mode) return null;
  const registering = view === 'register';
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(registering ? '/auth/register' : '/auth/login', form);
      onSignedIn(data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div role="dialog" aria-modal="true" aria-label="Account" className="max-h-full w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{user ? 'Your account' : registering ? 'Create account' : 'Sign in'}</h2>
          <button type="button" onClick={onClose} className="cursor-pointer text-sm underline">Close</button>
        </div>

        {user ? (
          <p className="mt-4 text-sm">You’re signed in as {user.name} ({user.role}).</p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3 text-sm">
            {registering && (
              <>
                <label className="block">Name<input required maxLength={100} autoComplete="name" className={field} value={form.name} onChange={set('name')} /></label>
                <label className="block">
                  I am a
                  <select className={field} value={form.role} onChange={set('role')}>
                    <option value="buyer">Buyer</option>
                    <option value="supplier">Supplier</option>
                  </select>
                </label>
              </>
            )}
            <label className="block">Email<input type="email" required autoComplete="email" className={field} value={form.email} onChange={set('email')} /></label>
            <label className="block">
              Password
              <input type="password" required minLength={registering ? 8 : undefined} maxLength={72} autoComplete={registering ? 'new-password' : 'current-password'} className={field} value={form.password} onChange={set('password')} />
            </label>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
            <button type="submit" disabled={busy} className={primary}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
            <button type="button" className="w-full cursor-pointer underline" onClick={() => { setView(registering ? 'signin' : 'register'); setError(''); }}>
              {registering ? 'I already have an account' : 'Create a new account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}