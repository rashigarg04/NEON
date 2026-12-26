import { Lock, X } from 'lucide-react';

function AuthNoticeModal({ mode, onClose }) {
  if (!mode) return null;

  const isSignIn = mode === 'signin';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neon-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-neon-border bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neon-navy text-neon-orange">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-neon-navy">
          {isSignIn ? 'Sign In to NEON' : 'Create a NEON Trade Account'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neon-slate">
          Authentication workflows ({isSignIn ? 'buyer/supplier login' : 'business registration & verification'})
          are planned for a dedicated upcoming phase. This placeholder keeps
          navigation cleanly wired with zero broken routes.
        </p>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthNoticeModal;
