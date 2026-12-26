import { Globe2 } from 'lucide-react';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="border-b border-neon-border bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-navy text-neon-orange">
            <Globe2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-neon-navy">
              NEON
            </span>
            <span className="block text-xs font-medium uppercase tracking-wider text-neon-slate">
              Global B2B Trade
            </span>
          </div>
        </Link>

        <span className="inline-flex items-center gap-2 rounded-full border border-neon-border bg-neon-muted px-3 py-1 text-xs font-semibold text-neon-navy">
          <span className="h-2 w-2 rounded-full bg-neon-orange" />
          Phase 1 Foundation
        </span>
      </div>
    </header>
  );
}

export default Header;
