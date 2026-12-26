const BADGE_STYLES = {
  featured: 'bg-neon-orange text-white',
  popular: 'bg-neon-navy text-white',
  frequently_enquired: 'bg-blue-600 text-white',
  trending: 'bg-emerald-600 text-white',
  new: 'bg-indigo-600 text-white',
  demo: 'border border-amber-300 bg-amber-50 text-amber-800',
};

const BADGE_LABELS = {
  featured: 'Featured',
  popular: 'Popular',
  frequently_enquired: 'Frequently Enquired',
  trending: 'Trending',
  new: 'New',
  demo: 'Demo Data',
};

function ProductBadge({ variant, label }) {
  const style = BADGE_STYLES[variant] || BADGE_STYLES.demo;
  const text = label || BADGE_LABELS[variant] || variant;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${style}`}
    >
      {text}
    </span>
  );
}

export default ProductBadge;
