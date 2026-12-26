import { Globe2 } from 'lucide-react';

function CountrySelector({ countries = [], selectedCountry, onSelectCountry }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onSelectCountry('')}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
          !selectedCountry
            ? 'bg-neon-navy text-white'
            : 'border border-neon-border bg-neon-surface text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark'
        }`}
      >
        <Globe2 className="h-3.5 w-3.5" />
        All Countries
      </button>

      {countries.map(({ name, count }) => {
        const active = selectedCountry.toLowerCase() === name.toLowerCase();
        return (
          <button
            key={name}
            type="button"
            onClick={() => onSelectCountry(name)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              active
                ? 'bg-neon-orange text-white'
                : 'border border-neon-border bg-white text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark'
            }`}
          >
            <span>{name}</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                active ? 'bg-white/20 text-white' : 'bg-neon-muted text-neon-slate'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default CountrySelector;
